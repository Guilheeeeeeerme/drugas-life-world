using System;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
    /// <summary>Empty room shell for a building; scene content mounts under <see cref="RoomHost"/>.</summary>
    public sealed class BuildingSceneView : MonoBehaviour
    {
        public Screen BuildingScreen { get; private set; }
        public Transform RoomHost { get; private set; }

        Action _back;
        GameObject _root;
        Text _title;

        public void Build(Transform parent, Screen building, string title, Action backToMap)
        {
            BuildingScreen = building;
            _back = backToMap;
            _root = ShellUi.Panel($"Building-{building}", parent);
            _title = ShellUi.CreateTitle(title, _root.transform);
            ShellUi.CreateBackButton(_root.transform, () => _back());

            var hostGo = new GameObject("RoomHost", typeof(RectTransform));
            hostGo.transform.SetParent(_root.transform, false);
            var hostRect = hostGo.GetComponent<RectTransform>();
            hostRect.anchorMin = new Vector2(0.05f, 0.08f);
            hostRect.anchorMax = new Vector2(0.95f, 0.82f);
            hostRect.offsetMin = Vector2.zero;
            hostRect.offsetMax = Vector2.zero;
            RoomHost = hostGo.transform;

            var placeholder = new GameObject("Placeholder", typeof(RectTransform), typeof(Text));
            placeholder.transform.SetParent(RoomHost, false);
            ShellUi.Stretch(placeholder.GetComponent<RectTransform>());
            var label = placeholder.GetComponent<Text>();
            label.text = "Cômodo vazio";
            label.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            label.fontSize = 20;
            label.alignment = TextAnchor.MiddleCenter;
            label.color = new Color(0.35f, 0.32f, 0.28f, 0.6f);

            _root.SetActive(false);
        }

        public void SetTitle(string title) => _title.text = title;

        public void Show(bool visible) => _root.SetActive(visible);
    }
}