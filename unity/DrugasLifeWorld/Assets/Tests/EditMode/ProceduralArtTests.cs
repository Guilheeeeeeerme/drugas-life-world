using System.Text.Json;
using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;
using UnityEngine;

public class ProceduralArtTests
{
    [Test]
    public void StyleTokens_LoadFromResources()
    {
        StyleTokens.ResetCacheForTests();
        var tokens = StyleTokens.Load();
        Assert.AreEqual("1.1.0-mocinha", tokens.ArtStyleVersion);
        Assert.AreEqual("#2a1f2e", tokens.FigureInk);
        Assert.NotNull(tokens.Palette?.Cream);
    }

    [Test]
    public void GeometryJson_ContainsRequiredKeys()
    {
        var json = Resources.Load<TextAsset>("Geometry").text;
        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;
        Assert.IsTrue(root.TryGetProperty("avatarRise", out var rise));
        Assert.AreEqual(76, rise.GetProperty("standing").GetInt32());
        Assert.IsTrue(root.TryGetProperty("handX", out _));
        Assert.IsTrue(root.TryGetProperty("handGrabRadius", out _));
        Assert.IsTrue(root.TryGetProperty("avatarSilhouette", out _));
        Assert.IsTrue(root.TryGetProperty("cookerTapBounds", out _));
        Assert.IsTrue(root.TryGetProperty("floorHeight", out _));
    }

    [Test]
    public void AvatarDrawer_StandingBoundsMatchGeometry()
    {
        GeometryData.ResetCacheForTests();
        var geometry = GeometryData.Load();
        var bounds = ProceduralAvatarDrawer.SceneBoundsForPose("standing", geometry);
        Assert.AreEqual(geometry.AvatarSilhouette.Width, bounds.width, 0.01f);
        Assert.AreEqual(76 + geometry.AvatarSilhouette.FootClearance, bounds.height, 0.01f);
    }

    [Test]
    public void AvatarDrawer_ProducesNonEmptyTexture()
    {
        var baseLia = Characters.CreateResidents()["lia"];
        var lia = new Character
        {
            Id = baseLia.Id,
            Name = baseLia.Name,
            Custom = baseLia.Custom,
            Appearance = baseLia.Appearance,
            Placement = baseLia.Placement,
            Expression = baseLia.Expression,
            Pose = "standing",
        };
        var tex = ProceduralAvatarDrawer.Draw(lia);
        Assert.NotNull(tex);
        Assert.Greater(tex.width, 0);
        Object.DestroyImmediate(tex);
    }
}