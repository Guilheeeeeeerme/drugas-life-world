using System;
using UnityEngine;

namespace Drugas.Presentation
{
    public sealed class MapView : MonoBehaviour
    {
        readonly (Screen screen, string label, bool available)[] _tiles =
        {
            (Screen.Apartment, "Apartamento", true),
            (Screen.Market, "Mercadinho", true),
            (Screen.Salon, "Salão", false),
            (Screen.Post, "Correio", false),
        };

        Action<Screen> _navigate;
        GameObject _root;

        public void Build(Transform parent, Action<Screen> navigate)
        {
            _navigate = navigate;
            _root = ShellUi.Panel("MapView", parent);
            ShellUi.CreateTitle("Mapa do bairro", _root.transform);
            ShellUi.CreateBackButton(_root.transform, () => _navigate(Screen.Title));

            for (var i = 0; i < _tiles.Length; i++)
            {
                var (screen, label, available) = _tiles[i];
                var row = i / 2;
                var col = i % 2;
                var minX = 0.08f + col * 0.46f;
                var maxX = minX + 0.4f;
                var minY = 0.52f - row * 0.22f;
                var maxY = minY + 0.18f;

                if (available)
                {
                    var button = ShellUi.CreateButton(label, _root.transform, new Vector2(minX, minY), new Vector2(maxX, maxY));
                    var destination = screen;
                    button.onClick.AddListener(() => _navigate(destination));
                }
                else
                {
                    var tile = ShellUi.CreateButton($"{label}\nEm breve", _root.transform, new Vector2(minX, minY), new Vector2(maxX, maxY));
                    tile.interactable = false;
                }
            }

            _root.SetActive(false);
        }

        public void Show(bool visible) => _root.SetActive(visible);
    }
}