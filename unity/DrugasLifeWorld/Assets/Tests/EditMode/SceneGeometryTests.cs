using Drugas.Domain;
using Drugas.Presentation;
using NUnit.Framework;

public class SceneGeometryTests
{
    [SetUp]
    public void SetUp() => GeometryData.ResetCacheForTests();

    [Test]
    public void EquipmentOffsets_StandingHandYUsesRiseFromGeometry()
    {
        var geometry = GeometryData.Load();
        var offsets = geometry.EquipmentOffsetsForPose("standing");
        Assert.AreEqual(geometry.HandYOffsetBase - geometry.AvatarRise.Standing, offsets["left"].Y, 0.01f);
        Assert.AreEqual(-24f, offsets["right"].Y, 0.01f);
    }

    [Test]
    public void SceneEntityFilter_ExcludesMarketCharacterFromApartmentKitchen()
    {
        var lia = Characters.CreateResidents()["lia"];
        lia = new Character
        {
            Id = lia.Id,
            Name = lia.Name,
            Placement = CharacterPlacement.Room("market", "shop", 120, 350),
            Pose = "standing",
        };

        Assert.IsFalse(SceneEntityFilter.CharacterInScene(lia, "apartment", "kitchen"));
        Assert.IsTrue(SceneEntityFilter.CharacterInScene(lia, "market", "shop"));
    }

}