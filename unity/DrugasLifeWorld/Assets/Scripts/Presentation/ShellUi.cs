using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
    static class ShellUi
    {
        public const float ReferenceWidth = 390f;
        public const float ReferenceHeight = 844f;
        public const float MinTouchTarget = 44f;

        static Font DefaultFont => Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");

        public static Canvas EnsureCanvas(Transform parent)
        {
            var canvasGo = new GameObject("ShellCanvas", typeof(RectTransform), typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            canvasGo.transform.SetParent(parent, false);

            var canvas = canvasGo.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;

            var scaler = canvasGo.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(ReferenceWidth, ReferenceHeight);
            scaler.matchWidthOrHeight = 0.5f;

            Stretch(canvasGo.GetComponent<RectTransform>());
            return canvas;
        }

        public static void Stretch(RectTransform rect)
        {
            rect.anchorMin = Vector2.zero;
            rect.anchorMax = Vector2.one;
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;
        }

        public static GameObject Panel(string name, Transform parent)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image));
            go.transform.SetParent(parent, false);
            Stretch(go.GetComponent<RectTransform>());
            go.GetComponent<Image>().color = new Color(0.93f, 0.89f, 0.82f, 1f);
            return go;
        }

        public static Text CreateTitle(string text, Transform parent)
        {
            var go = new GameObject("Title", typeof(RectTransform), typeof(Text));
            go.transform.SetParent(parent, false);
            var rect = go.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0.08f, 0.86f);
            rect.anchorMax = new Vector2(0.92f, 0.95f);
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;

            var label = go.GetComponent<Text>();
            label.text = text;
            label.font = DefaultFont;
            label.fontSize = 28;
            label.alignment = TextAnchor.MiddleCenter;
            label.color = new Color(0.2f, 0.16f, 0.12f);
            return label;
        }

        public static Button CreateButton(string label, Transform parent, Vector2 anchorMin, Vector2 anchorMax)
        {
            var go = new GameObject(label, typeof(RectTransform), typeof(Image), typeof(Button));
            go.transform.SetParent(parent, false);
            var rect = go.GetComponent<RectTransform>();
            rect.anchorMin = anchorMin;
            rect.anchorMax = anchorMax;
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;

            var size = (anchorMax - anchorMin) * new Vector2(ReferenceWidth, ReferenceHeight);
            if (size.y < MinTouchTarget)
            {
                var pad = (MinTouchTarget - size.y) * 0.5f / ReferenceHeight;
                rect.anchorMin = new Vector2(anchorMin.x, anchorMin.y - pad);
                rect.anchorMax = new Vector2(anchorMax.x, anchorMax.y + pad);
            }

            go.GetComponent<Image>().color = new Color(0.36f, 0.67f, 0.55f, 1f);

            var textGo = new GameObject("Label", typeof(RectTransform), typeof(Text));
            textGo.transform.SetParent(go.transform, false);
            Stretch(textGo.GetComponent<RectTransform>());
            var text = textGo.GetComponent<Text>();
            text.text = label;
            text.font = DefaultFont;
            text.fontSize = 22;
            text.alignment = TextAnchor.MiddleCenter;
            text.color = Color.white;

            return go.GetComponent<Button>();
        }

        public static Button CreateBackButton(Transform parent, System.Action onClick)
        {
            var button = CreateButton("←", parent, new Vector2(0.04f, 0.88f), new Vector2(0.16f, 0.96f));
            button.onClick.AddListener(() => onClick());
            return button;
        }
    }
}