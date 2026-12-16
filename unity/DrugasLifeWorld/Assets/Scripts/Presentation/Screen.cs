using System;

namespace Drugas.Presentation
{
    /// <summary>Aligned with TypeScript <c>Screen</c> in src/world/types.ts.</summary>
    public enum Screen
    {
        Title,
        Map,
        Creator,
        Apartment,
        Market,
        Salon,
        Post,
        School,
        Care,
        Coast,
        Countryside,
    }

    public static class ScreenExtensions
    {
        public static string ToId(this Screen screen) =>
            screen switch
            {
                Screen.Title => "title",
                Screen.Map => "map",
                Screen.Creator => "creator",
                Screen.Apartment => "apartment",
                Screen.Market => "market",
                Screen.Salon => "salon",
                Screen.Post => "post",
                Screen.School => "school",
                Screen.Care => "care",
                Screen.Coast => "coast",
                Screen.Countryside => "countryside",
                _ => throw new ArgumentOutOfRangeException(nameof(screen), screen, null),
            };

        public static Screen FromId(string id) =>
            id switch
            {
                "title" => Screen.Title,
                "map" => Screen.Map,
                "creator" => Screen.Creator,
                "apartment" => Screen.Apartment,
                "market" => Screen.Market,
                "salon" => Screen.Salon,
                "post" => Screen.Post,
                "school" => Screen.School,
                "care" => Screen.Care,
                "coast" => Screen.Coast,
                "countryside" => Screen.Countryside,
                _ => Screen.Title,
            };

        public static bool IsBuilding(this Screen screen) =>
            screen is Screen.Apartment or Screen.Market or Screen.Salon or Screen.Post or Screen.School or Screen.Care
                or Screen.Coast or Screen.Countryside;
    }
}
