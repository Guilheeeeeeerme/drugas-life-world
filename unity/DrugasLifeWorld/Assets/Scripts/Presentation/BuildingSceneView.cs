using System;
using System.Collections;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
    /// <summary>Empty room shell for a building; scene content mounts under <see cref="RoomHost"/>.</summary>
    public sealed class BuildingSceneView : MonoBehaviour
    {
        public Screen BuildingScreen { get; private set; }
        public Transform RoomHost { get; private set; }
        public Transform ShellRoot => _root.transform;

        Action _back;
        GameObject _root;
        Text _title;
        BandFadeOverlay _fade;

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
            var roomCount = GeometryConfig.RoomsFor(building.ToId()).Count;
            hostRect.anchorMin = new Vector2(0.04f, 0.18f);
            hostRect.anchorMax = new Vector2(0.96f, roomCount > 1 ? 0.79f : 0.87f);
            hostRect.offsetMin = Vector2.zero;
            hostRect.offsetMax = Vector2.zero;
            RoomHost = hostGo.transform;

            _root.SetActive(false);
        }

        public void SetTitle(string title) => _title.text = title;

        public void Show(bool visible) => _root.SetActive(visible);

        /// <summary>Overlay used for the elevator band transition (and any future scene swap).</summary>
        public static BandFadeOverlay EnsureBandFade(BuildingSceneView view)
        {
            if (view._fade != null) return view._fade;
            var overlayGo = new GameObject("BandFade", typeof(RectTransform), typeof(CanvasGroup));
            overlayGo.transform.SetParent(view._root.transform, false);
            ShellUi.Stretch(overlayGo.GetComponent<RectTransform>());
            overlayGo.transform.SetAsLastSibling();
            overlayGo.GetComponent<Image>();
            var image = overlayGo.AddComponent<Image>();
            image.color = new Color(0.16f, 0.1f, 0.2f, 1f);
            image.raycastTarget = false;
            view._fade = overlayGo.AddComponent<BandFadeOverlay>();
            return view._fade;
        }
    }

    public sealed class BandFadeOverlay : MonoBehaviour
    {
        CanvasGroup _group;

        CanvasGroup Group => _group ??= GetComponent<CanvasGroup>();

        public IEnumerator Fade(float alpha, float seconds)
        {
            Group.blocksRaycasts = alpha > 0.01f;
            var from = Group.alpha;
            var elapsed = 0f;
            while (elapsed < seconds)
            {
                elapsed += Time.unscaledDeltaTime;
                Group.alpha = Mathf.Lerp(from, alpha, seconds <= 0f ? 1f : elapsed / seconds);
                yield return null;
            }

            Group.alpha = alpha;
        }
    }
}
