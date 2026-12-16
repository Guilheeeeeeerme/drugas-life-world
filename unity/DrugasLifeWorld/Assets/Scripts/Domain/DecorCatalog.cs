using System.Collections.Generic;
using System.Linq;

namespace Drugas.Domain
{
    public sealed record DecorEntry(string Id, string Name, string Tab, string Shape, int Color, int Detail)
    {
        public (int width, int height, string icon) ShapeSpec => DecorCatalog.Shapes[Shape];
    }

    public static class DecorCatalog
    {
        public static readonly Dictionary<string, (int width, int height, string icon)> Shapes = new()
        {
            ["wall"] = (0, 0, "▨"), ["floor"] = (0, 0, "▧"), ["sofa"] = (104, 54, "🛋️"), ["bed"] = (109, 47, "🛏️"),
            ["chair"] = (48, 59, "🪑"), ["table"] = (80, 50, "▤"), ["shelf"] = (75, 78, "📚"), ["cupboard"] = (70, 76, "🚪"),
            ["screen"] = (57, 44, "📺"), ["lamp"] = (42, 69, "💡"), ["speaker"] = (36, 52, "🔊"), ["pillow"] = (42, 25, "◆"),
            ["pouf"] = (51, 31, "●"), ["plant"] = (39, 53, "🪴"), ["rug"] = (110, 32, "▰"),
            ["poster"] = (42, 52, "🖼️"), ["toy"] = (43, 34, "🧸"),
        };

        public static readonly DecorEntry[] Catalog =
        {
            new("pink-stripe", "Rosa listrada", "walls", "wall", 0xf6c4d7, 0xcf83a6),
            new("lavender-dots", "Lavanda poá", "walls", "wall", 0xd9c9ed, 0xae93cc),
            new("blue-tile", "Azulejo azul", "walls", "wall", 0xcde4ee, 0x9dbbce),
            new("mint-stripe", "Menta listrada", "walls", "wall", 0xcfecd8, 0xa4c9ac),
            new("honey-dots", "Mel poá", "walls", "wall", 0xffe4ad, 0xd9ab76),
            new("peach-tile", "Azulejo pêssego", "walls", "wall", 0xf2c9af, 0xcd9a8b),
            new("cream-wall", "Creme", "walls", "wall", 0xf9e9c8, 0xf0d7a5),
            new("night-wall", "Céu estrelado", "walls", "wall", 0xa6add9, 0xffecc5),
            new("honey-floor", "Madeira de mel", "floors", "floor", 0xf0bd8d, 0xcf9a72),
            new("walnut-floor", "Madeira escura", "floors", "floor", 0xbe8a77, 0x986b64),
            new("mint-floor", "Ladrilho menta", "floors", "floor", 0xb4d8c9, 0x8fb9a9),
            new("peach-floor", "Ladrilho pêssego", "floors", "floor", 0xf4c1ab, 0xdc9e8b),
            new("lilac-floor", "Ladrilho lilás", "floors", "floor", 0xd5c6e0, 0xa793c0),
            new("sand-floor", "Pedra areia", "floors", "floor", 0xf3dda9, 0xd4bb8d),
            new("berry-sofa", "Sofá amora", "seats", "sofa", 0xbe83b2, 0xf1bdcd),
            new("sage-sofa", "Sofá sálvia", "seats", "sofa", 0x80b39d, 0xc3dfb5),
            new("peach-sofa", "Sofá pêssego", "seats", "sofa", 0xe4a382, 0xf9d2a5),
            new("rose-bed", "Cama rosa", "seats", "bed", 0xd589a8, 0xffd5da),
            new("star-bed", "Cama estrela", "seats", "bed", 0xab9dd5, 0xffe29c),
            new("cloud-bed", "Cama nuvem", "seats", "bed", 0x9ec7dd, 0xeff0f4),
            new("honey-table", "Mesa de mel", "tables", "table", 0xde9a6e, 0xffdb9f),
            new("mint-table", "Mesa menta", "tables", "table", 0x75a990, 0xcde8b8),
            new("rose-table", "Mesa rosa", "tables", "table", 0xc580a0, 0xf7c2d4),
            new("blue-chair", "Cadeira azul", "tables", "chair", 0x87aeca, 0xb7e2ea),
            new("peach-chair", "Cadeira pêssego", "tables", "chair", 0xdb9879, 0xffd1ad),
            new("sage-chair", "Cadeira sálvia", "tables", "chair", 0x92b78a, 0xcee2b4),
            new("mint-cupboard", "Armário menta", "storage", "cupboard", 0x9ac2a2, 0xcfe5b8),
            new("berry-cupboard", "Armário amora", "storage", "cupboard", 0xab7c9f, 0xefc0dc),
            new("peach-cupboard", "Armário pêssego", "storage", "cupboard", 0xd49b7f, 0xf8d0a5),
            new("cloud-shelf", "Estante nuvem", "storage", "shelf", 0x9eafd4, 0xe6e6f6),
            new("honey-shelf", "Estante de mel", "storage", "shelf", 0xc89769, 0xffd49a),
            new("mint-screen", "TV menta", "electronics", "screen", 0xaad2b3, 0x8bd5d9),
            new("pink-screen", "TV rosa", "electronics", "screen", 0xedb0c0, 0xbd9bd6),
            new("blue-speaker", "Caixa de som azul", "electronics", "speaker", 0x96b5d2, 0xd0ddf3),
            new("honey-speaker", "Caixa de som de mel", "electronics", "speaker", 0xd99b6c, 0xffdba5),
            new("star-lamp", "Luminária estrela", "electronics", "lamp", 0xd79d74, 0xffdf96),
            new("lilac-lamp", "Luminária lilás", "electronics", "lamp", 0xb89acb, 0xeac6ed),
            new("berry-pillow", "Almofada amora", "accents", "pillow", 0xb77caa, 0xefb9da),
            new("sun-pillow", "Almofada sol", "accents", "pillow", 0xf0be77, 0xffefba),
            new("cloud-pouf", "Pufe nuvem", "accents", "pouf", 0xaeb9df, 0xe7e9f7),
            new("mint-pouf", "Pufe menta", "accents", "pouf", 0x83b89c, 0xc1e4b7),
            new("rose-plant", "Planta rosa", "accents", "plant", 0xe7a7af, 0x8db998),
            new("blue-plant", "Planta azul", "accents", "plant", 0x94b8d6, 0xa3bf88),
            new("star-rug", "Tapete estrela", "accents", "rug", 0xdfa3c0, 0xffdb98),
            new("lake-rug", "Tapete lago", "accents", "rug", 0xa4c9d3, 0xd6e9e7),
            new("moon-poster", "Quadro da lua", "accents", "poster", 0xa29cca, 0xffe297),
            new("toy-bear", "Urso de brinquedo", "accents", "toy", 0xcf927a, 0xf2bfaa),
        };

        public static DecorEntry Find(string id) =>
            Catalog.FirstOrDefault(entry => entry.Id == id);
    }
}
