using System;
using System.Collections.Generic;
using System.Linq;
using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;
using UnityEngine;
using AppScreen = Drugas.Presentation.Screen;
using AppScreenExtensions = Drugas.Presentation.ScreenExtensions;

public class ShellNavigationTests
{
    GameObject _root;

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
        var es = UnityEngine.Object.FindFirstObjectByType<UnityEngine.EventSystems.EventSystem>();
        if (es != null)
            UnityEngine.Object.DestroyImmediate(es.gameObject);
    }

    [Test]
    public void Map_OpensApartment()
    {
        var shell = UnityEngine.Object.FindFirstObjectByType<ShellController>();
        Assert.IsNotNull(shell);
        shell.Navigate(AppScreen.Map);
        shell.Navigate(AppScreen.Apartment);
        Assert.AreEqual(AppScreen.Apartment, shell.Current);
        Assert.AreEqual("apartment", shell.Store.Read().Screen);
    }

    [Test]
    public void Apartment_BackToMap()
    {
        var shell = UnityEngine.Object.FindFirstObjectByType<ShellController>();
        shell.Navigate(AppScreen.Map);
        shell.Navigate(AppScreen.Apartment);
        shell.Navigate(AppScreen.Map);
        Assert.AreEqual(AppScreen.Map, shell.Current);
    }

    [Test]
    public void City_Map_ShowsSixBuildingsWithoutCoastOrCountryside()
    {
        var shell = UnityEngine.Object.FindFirstObjectByType<ShellController>();
        shell.Navigate(AppScreen.Map);
        var mapView = UnityEngine.Object.FindFirstObjectByType<MapView>();
        CollectionAssert.AreEqual(
            new[]
            {
                AppScreen.Apartment, AppScreen.Market, AppScreen.Salon,
                AppScreen.Post, AppScreen.School, AppScreen.Care,
            },
            mapView.BuildingScreens);

        Assert.AreEqual(AppScreen.Title, AppScreenExtensions.FromId("coast"));
        Assert.AreEqual(AppScreen.Title, AppScreenExtensions.FromId("countryside"));
        Assert.AreEqual(9, Enum.GetValues(typeof(AppScreen)).Length);
    }

    [Test]
    public void AllSixCityBuildings_OpenWithoutMissingScreens()
    {
        var shell = UnityEngine.Object.FindFirstObjectByType<ShellController>();
        foreach (var (screen, id) in new[]
                 {
                     (AppScreen.Apartment, "apartment"), (AppScreen.Market, "market"),
                     (AppScreen.Salon, "salon"), (AppScreen.Post, "post"),
                     (AppScreen.School, "school"), (AppScreen.Care, "care"),
                 })
        {
            shell.Navigate(AppScreen.Map);
            shell.Navigate(screen);
            Assert.AreEqual(screen, shell.Current);
            Assert.AreEqual(id, shell.Store.Read().Screen);
        }
    }
}