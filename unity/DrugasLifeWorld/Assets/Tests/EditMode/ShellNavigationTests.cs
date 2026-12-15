using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;
using UnityEngine;
using AppScreen = Drugas.Presentation.Screen;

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
            Object.DestroyImmediate(_root);
        var es = Object.FindFirstObjectByType<UnityEngine.EventSystems.EventSystem>();
        if (es != null)
            Object.DestroyImmediate(es.gameObject);
    }

    [Test]
    public void Map_OpensApartment()
    {
        var shell = Object.FindFirstObjectByType<ShellController>();
        Assert.IsNotNull(shell);
        shell.Navigate(AppScreen.Map);
        shell.Navigate(AppScreen.Apartment);
        Assert.AreEqual(AppScreen.Apartment, shell.Current);
        Assert.AreEqual("apartment", shell.Store.Read().Screen);
    }

    [Test]
    public void Apartment_BackToMap()
    {
        var shell = Object.FindFirstObjectByType<ShellController>();
        shell.Navigate(AppScreen.Map);
        shell.Navigate(AppScreen.Apartment);
        shell.Navigate(AppScreen.Map);
        Assert.AreEqual(AppScreen.Map, shell.Current);
    }
}