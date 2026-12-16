using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace Drugas.Presentation
{
    public sealed class MapView : MonoBehaviour
    {
        public static readonly (Screen screen, string label)[] CityTiles =
        {
            (Screen.Apartment, "Home"),
            (Screen.Market, "Mercadinho"),
            (Screen.Salon, "Salão"),
            (Screen.Post, "Correio"),
            (Screen.School, "Escola"),
            (Screen.Care, "Cuidados"),
        };

        public IReadOnlyList<Screen> BuildingScreens => CityTiles.Select(tile => tile.screen).ToList();

        Action<Screen> _navigate;
        GameObject _root;

        public void Build(Transform parent, Action<Screen> navigate)
        {
            _navigate = navigate;
            _root = ShellUi.Panel("MapView", parent);
            ShellUi.CreateTitle("Mapa do bairro", _root.transform);
            ShellUi.CreateBackButton(_root.transform, () => _navigate(Screen.Title));

            for (var i = 0; i < CityTiles.Length; i++)
            {
                var (screen, label) = CityTiles[i];
                var row = i / 2;
                var col = i % 2;
                var minX = 0.08f + col * 0.46f;
                var maxX = minX + 0.4f;
                var minY = 0.62f - row * 0.19f;
                var maxY = minY + 0.15f;

                var button = ShellUi.CreateButton(label, _root.transform, new Vector2(minX, minY), new Vector2(maxX, maxY));
                var destination = screen;
                button.onClick.AddListener(() => _navigate(destination));
            }

            _root.SetActive(false);
        }

        public void Show(bool visible) => _root.SetActive(visible);
    }
}
