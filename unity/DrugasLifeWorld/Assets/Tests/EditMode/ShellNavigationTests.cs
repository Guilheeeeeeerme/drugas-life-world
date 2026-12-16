using System;
using System.Collections.Generic;
using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.UI;
using AppScreen = Drugas.Presentation.Screen;

public class ShellNavigationTests
{
    GameObject _root;
    GameObject _mural;

    [SetUp]
    public void SetUp()
    {
        _root = new GameObject("ShellRoot");
        var shell = _root.AddComponent<ShellController>();
        var json = Resources.Load<TextAsset>("Fixtures/initial-world");
        var store = new WorldStore(WorldJson.Parse(json.text));
        shell.Initialize(store);
    }

    [TearDown]
    public void TearDown()
    {
        if (_root != null)
            UnityEngine.Object.DestroyImmediate(_root);
        if (_mural != null)
            UnityEngine.Object.DestroyImmediate(_mural);
        var es = UnityEngine.Object.FindAnyObjectByType<UnityEngine.EventSystems.EventSystem>();
        if (es != null)
            UnityEngine.Object.DestroyImmediate(es.gameObject);
    }

    [Test]
    public void Map_OpensApartment()
    {
        var shell = UnityEngine.Object.FindAnyObjectByType<ShellController>();
        Assert.IsNotNull(shell);
        shell.Navigate(AppScreen.Map);
        shell.Navigate(AppScreen.Apartment);
        Assert.AreEqual(AppScreen.Apartment, shell.Current);
        Assert.AreEqual("apartment", shell.Store.Read().Screen);
    }

    [Test]
    public void Apartment_BackToMap()
    {
        var shell = UnityEngine.Object.FindAnyObjectByType<ShellController>();
        shell.Navigate(AppScreen.Map);
        shell.Navigate(AppScreen.Apartment);
        shell.Navigate(AppScreen.Map);
        Assert.AreEqual(AppScreen.Map, shell.Current);
    }

    [Test]
    public void Map_ShowsSixCityBuildingsPlusPlayableStubs()
    {
        var shell = UnityEngine.Object.FindAnyObjectByType<ShellController>();
        shell.Navigate(AppScreen.Map);
        var mapView = UnityEngine.Object.FindAnyObjectByType<MapView>(UnityEngine.FindObjectsInactive.Include);
        CollectionAssert.AreEqual(
            new[]
            {
                AppScreen.Apartment, AppScreen.Market, AppScreen.Salon,
                AppScreen.Post, AppScreen.School, AppScreen.Care,
                AppScreen.Coast, AppScreen.Countryside,
            },
            mapView.BuildingScreens);

        Assert.AreEqual(11, Enum.GetValues(typeof(AppScreen)).Length);
        ScrollRect scroll = null;
        foreach (Transform sibling in mapView.transform.parent)
        {
            var buildingScroll = sibling.Find("BuildingScroll");
            if (buildingScroll == null) continue;
            scroll = buildingScroll.GetComponent<ScrollRect>();
            break;
        }
        Assert.IsNotNull(scroll);
        Assert.IsFalse(scroll.horizontal);
        Assert.IsTrue(scroll.vertical);
        Assert.AreEqual(2, scroll.content.GetComponent<GridLayoutGroup>().constraintCount);
        Assert.AreEqual(8, scroll.content.childCount);
    }

    [Test]
    public void AllEightBuildings_OpenWithoutMissingScreens()
    {
        var shell = UnityEngine.Object.FindAnyObjectByType<ShellController>();
        foreach (var (screen, id) in new[]
                 {
                     (AppScreen.Apartment, "apartment"), (AppScreen.Market, "market"),
                     (AppScreen.Salon, "salon"), (AppScreen.Post, "post"),
                     (AppScreen.School, "school"), (AppScreen.Care, "care"),
                     (AppScreen.Coast, "coast"), (AppScreen.Countryside, "countryside"),
                 })
        {
            shell.Navigate(AppScreen.Map);
            shell.Navigate(screen);
            Assert.AreEqual(screen, shell.Current);
            Assert.AreEqual(id, shell.Store.Read().Screen);
        }
    }

    [Test]
    public void Mural_ProjectionTracksSecrets()
    {
        _mural = ShellUi.CreateMural(new GameObject("MuralHost").transform);
        var world = WorldJson.Parse(Resources.Load<TextAsset>("Fixtures/initial-world").text);
        ShellUi.RefreshMural(_mural, world);
        var safe = _mural.transform.Find("Discovery-safe").GetComponent<UnityEngine.UI.Image>();
        Assert.AreEqual(ShellUi.LockedColor, safe.color);

        world.Secrets["apartment-secret-safe"] = true;
        ShellUi.RefreshMural(_mural, world);
        Assert.AreEqual(ShellUi.UnlockedColor, safe.color);
        var market = _mural.transform.Find("Discovery-market").GetComponent<UnityEngine.UI.Image>();
        Assert.AreEqual(ShellUi.LockedColor, market.color);
    }

    [Test]
    public void SafeAreaLayout_UsesPortraitDeviceInsets()
    {
        var safeRoot = new GameObject("SafeAreaTest", typeof(RectTransform));
        safeRoot.transform.SetParent(_root.transform, false);
        var safeArea = safeRoot.AddComponent<SafeAreaLayout>();
        safeArea.Apply(new Rect(18f, 36f, 354f, 772f), new Vector2(390f, 844f));

        var rect = safeRoot.GetComponent<RectTransform>();
        Assert.AreEqual(18f / 390f, rect.anchorMin.x, 0.001f);
        Assert.AreEqual(36f / 844f, rect.anchorMin.y, 0.001f);
        Assert.AreEqual(372f / 390f, rect.anchorMax.x, 0.001f);
        Assert.AreEqual(808f / 844f, rect.anchorMax.y, 0.001f);
    }

    [Test]
    public void MultiRoomBuilding_ShowsOneRoomAtATimeAndSwitchesByTouchTab()
    {
        var shell = UnityEngine.Object.FindAnyObjectByType<ShellController>();
        shell.Navigate(AppScreen.School);

        BuildingSceneView school = null;
        foreach (var candidate in UnityEngine.Object.FindObjectsByType<BuildingSceneView>(
                     FindObjectsInactive.Include, FindObjectsSortMode.None))
        {
            if (candidate.BuildingScreen == AppScreen.School)
            {
                school = candidate;
                break;
            }
        }

        Assert.IsNotNull(school);
        var stage = school.RoomHost.Find("SceneStage").GetComponent<RawImage>();
        Assert.AreEqual(1f / 3f, stage.uvRect.width, 0.001f);
        Assert.AreEqual(0f, stage.uvRect.x, 0.001f);

        var navigation = school.ShellRoot.Find("RoomNavigation");
        Assert.AreEqual(3, navigation.childCount);
        foreach (Transform child in navigation)
            Assert.GreaterOrEqual(child.GetComponent<LayoutElement>().minWidth, ShellUi.MinTouchTarget);

        Assert.IsTrue(navigation.gameObject.activeInHierarchy);
        navigation.GetChild(2).GetComponent<Button>().onClick.Invoke();
        Assert.AreEqual(2f / 3f, stage.uvRect.x, 0.001f);
        Assert.AreEqual(1f / 3f, stage.uvRect.width, 0.001f);
    }

    [Test]
    public void Title_HidesBuildingChrome()
    {
        var shell = UnityEngine.Object.FindAnyObjectByType<ShellController>();
        shell.Navigate(AppScreen.School);
        shell.Navigate(AppScreen.Title);

        var school = UnityEngine.Object.FindObjectsByType<BuildingSceneView>(
            FindObjectsInactive.Include, FindObjectsSortMode.None);
        BuildingSceneView schoolView = null;
        foreach (var candidate in school)
        {
            if (candidate.BuildingScreen == AppScreen.School)
                schoolView = candidate;
        }

        var navigation = schoolView.ShellRoot.Find("RoomNavigation");
        Assert.IsFalse(navigation.gameObject.activeInHierarchy);

        var visibleLabels = 0;
        foreach (var text in UnityEngine.Object.FindObjectsByType<Text>(FindObjectsInactive.Exclude))
        {
            if (text.gameObject.activeInHierarchy && text.text == "Personagens")
                visibleLabels++;
        }

        Assert.AreEqual(0, visibleLabels);
    }
}
