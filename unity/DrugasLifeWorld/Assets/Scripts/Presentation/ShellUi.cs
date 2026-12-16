using System.Collections.Generic;
using Drugas.Domain;
using UnityEngine;
using UnityEngine.UI;

namespace Drugas.Presentation
{
    public static class ShellUi
    {
        public const float ReferenceWidth = 390f;
        public const float ReferenceHeight = 844f;
        public const float MinTouchTarget = 44f;

        static Font DefaultFont => Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        static Sprite _roundedSprite;
        static Sprite _solidSprite;

        public static Color Ink => ColorFromHex("#2a1f2e");
        public static Color Plum => ColorFromHex("#65356b");
        public static Color Mint => ColorFromHex("#7cb89a");
        public static Color Paper => ColorFromHex("#f3e8d4");
        public static Color Highlight => ColorFromHex("#fff5e7");
        public static Color Rose => ColorFromHex("#c97b8f");

        public static Canvas EnsureCanvas(Transform parent)
        {
            var canvasGo = new GameObject("ShellCanvas", typeof(RectTransform), typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            canvasGo.transform.SetParent(parent, false);

            var canvas = canvasGo.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;

            var scaler = canvasGo.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(ReferenceWidth, ReferenceHeight);
            scaler.matchWidthOrHeight = 0f;

            Stretch(canvasGo.GetComponent<RectTransform>());
            return canvas;
        }

        public static RectTransform EnsureSafeAreaRoot(Transform canvasRoot)
        {
            var backdrop = new GameObject("ShellBackdrop", typeof(RectTransform), typeof(Image));
            backdrop.transform.SetParent(canvasRoot, false);
            Stretch(backdrop.GetComponent<RectTransform>());
            var background = backdrop.GetComponent<Image>();
            background.sprite = SolidSprite();
            background.type = Image.Type.Simple;
            background.color = Paper;
            background.raycastTarget = false;

            var safeArea = new GameObject("SafeAreaRoot", typeof(RectTransform), typeof(SafeAreaLayout));
            safeArea.transform.SetParent(canvasRoot, false);
            var rect = safeArea.GetComponent<RectTransform>();
            Stretch(rect);
            safeArea.GetComponent<SafeAreaLayout>().ApplyCurrent();
            return rect;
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
            var image = go.GetComponent<Image>();
            image.sprite = RoundedSprite();
            image.type = Image.Type.Sliced;
            image.color = Paper;
            image.raycastTarget = false;
            var outline = go.AddComponent<Outline>();
            outline.effectColor = Ink;
            outline.effectDistance = new Vector2(1.5f, -1.5f);
            var shadow = go.AddComponent<Shadow>();
            shadow.effectColor = new Color(0.20f, 0.13f, 0.23f, 0.18f);
            shadow.effectDistance = new Vector2(0f, -4f);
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
            label.fontSize = 32;
            label.fontStyle = FontStyle.Bold;
            label.alignment = TextAnchor.MiddleCenter;
            label.color = Plum;
            label.raycastTarget = false;
            return label;
        }

        public static Button CreateButton(string label, Transform parent, Vector2 anchorMin, Vector2 anchorMax, Color? fillColor = null)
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

            var frame = go.GetComponent<Image>();
            frame.sprite = RoundedSprite();
            frame.type = Image.Type.Sliced;
            frame.color = Ink;
            var button = go.GetComponent<Button>();
            button.targetGraphic = frame;
            button.transition = Selectable.Transition.ColorTint;
            button.colors = new ColorBlock
            {
                normalColor = Color.white,
                highlightedColor = Highlight,
                pressedColor = Rose,
                selectedColor = Highlight,
                disabledColor = new Color(0.55f, 0.50f, 0.58f, 0.55f),
                colorMultiplier = 1f,
                fadeDuration = 0.12f,
            };
            var shadow = go.AddComponent<Shadow>();
            shadow.effectColor = new Color(0.20f, 0.13f, 0.23f, 0.24f);
            shadow.effectDistance = new Vector2(0f, -4f);

            var fillGo = new GameObject("Fill", typeof(RectTransform), typeof(Image));
            fillGo.transform.SetParent(go.transform, false);
            var fillRect = fillGo.GetComponent<RectTransform>();
            fillRect.anchorMin = Vector2.zero;
            fillRect.anchorMax = Vector2.one;
            fillRect.offsetMin = new Vector2(3f, 3f);
            fillRect.offsetMax = new Vector2(-3f, -3f);
            var fill = fillGo.GetComponent<Image>();
            fill.sprite = RoundedSprite();
            fill.type = Image.Type.Sliced;
            fill.color = fillColor ?? Mint;
            fill.raycastTarget = false;

            var textGo = new GameObject("Label", typeof(RectTransform), typeof(Text));
            textGo.transform.SetParent(go.transform, false);
            Stretch(textGo.GetComponent<RectTransform>());
            var text = textGo.GetComponent<Text>();
            text.text = label;
            text.font = DefaultFont;
            text.fontSize = 22;
            text.fontStyle = FontStyle.Bold;
            text.alignment = TextAnchor.MiddleCenter;
            text.color = Ink;
            text.raycastTarget = false;

            return button;
        }

        public static Sprite RoundedSprite()
        {
            if (_roundedSprite != null) return _roundedSprite;
            const int size = 64;
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, false)
            {
                name = "ShellRoundedSpriteTexture",
                filterMode = FilterMode.Bilinear,
                wrapMode = TextureWrapMode.Clamp,
                hideFlags = HideFlags.HideAndDontSave,
            };
            var center = (size - 1) * 0.5f;
            const float radius = 12f;
            for (var y = 0; y < size; y++)
            for (var x = 0; x < size; x++)
            {
                var dx = Mathf.Max(Mathf.Abs(x - center) - (center - radius), 0f);
                var dy = Mathf.Max(Mathf.Abs(y - center) - (center - radius), 0f);
                var distance = Mathf.Sqrt(dx * dx + dy * dy);
                texture.SetPixel(x, y, distance <= radius - 1f ? Color.white
                    : distance < radius ? new Color(1f, 1f, 1f, radius - distance) : Color.clear);
            }
            texture.Apply();
            _roundedSprite = Sprite.Create(texture, new Rect(0, 0, size, size), new Vector2(0.5f, 0.5f), 100f,
                0, SpriteMeshType.FullRect, new Vector4(16f, 16f, 16f, 16f));
            _roundedSprite.name = "ShellRoundedSprite";
            _roundedSprite.hideFlags = HideFlags.HideAndDontSave;
            return _roundedSprite;
        }

        static Sprite SolidSprite()
        {
            if (_solidSprite != null) return _solidSprite;
            var texture = new Texture2D(2, 2, TextureFormat.RGBA32, false)
            {
                name = "ShellSolidSpriteTexture",
                filterMode = FilterMode.Point,
                wrapMode = TextureWrapMode.Clamp,
                hideFlags = HideFlags.HideAndDontSave,
            };
            texture.SetPixels(new[] { Color.white, Color.white, Color.white, Color.white });
            texture.Apply();
            _solidSprite = Sprite.Create(texture, new Rect(0, 0, 2, 2), new Vector2(0.5f, 0.5f), 100f);
            _solidSprite.name = "ShellSolidSprite";
            _solidSprite.hideFlags = HideFlags.HideAndDontSave;
            return _solidSprite;
        }

        static Color ColorFromHex(string hex)
        {
            ColorUtility.TryParseHtmlString(hex, out var color);
            return color;
        }

        public static Button CreateBackButton(Transform parent, System.Action onClick)
        {
            var button = CreateButton("←", parent, new Vector2(0.04f, 0.88f), new Vector2(0.16f, 0.96f));
            button.onClick.AddListener(() => onClick());
            return button;
        }

        /// <summary>Mural silhouettes: icon-only projection of the four discovery keys; no parallel registry.
        /// Dots are procedural circle Images (LegacyRuntime.ttf lacks ○/●/emoji glyphs).</summary>
        public static GameObject CreateMural(Transform parent)
        {
            var row = new GameObject("DiscoveryMural", typeof(RectTransform), typeof(Image));
            row.transform.SetParent(parent, false);
            var rect = row.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0.08f, 0.78f);
            rect.anchorMax = new Vector2(0.92f, 0.84f);
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;
            row.GetComponent<Image>().color = new Color(1f, 0.96f, 0.91f, 1f);
            row.GetComponent<Image>().sprite = RoundedSprite();
            row.GetComponent<Image>().type = Image.Type.Sliced;
            var outline = row.AddComponent<Outline>();
            outline.effectColor = Ink;
            outline.effectDistance = new Vector2(1.5f, -1.5f);
            var shadow = row.AddComponent<Shadow>();
            shadow.effectColor = new Color(0.20f, 0.13f, 0.23f, 0.16f);
            shadow.effectDistance = new Vector2(0f, -3f);

            var layout = row.AddComponent<HorizontalLayoutGroup>();
            layout.spacing = 14;
            layout.padding = new RectOffset(10, 10, 4, 4);
            layout.childAlignment = TextAnchor.MiddleCenter;
            layout.childForceExpandWidth = false;
            layout.childControlHeight = true;

            var sprite = CircleSprite();
            var keys = new[] { "safe", "market", "salon", "combo" };
            for (var i = 0; i < keys.Length; i++)
            {
                var dot = new GameObject($"Discovery-{keys[i]}", typeof(RectTransform), typeof(Image));
                dot.transform.SetParent(row.transform, false);
                var image = dot.GetComponent<Image>();
                image.sprite = sprite;
                image.preserveAspect = true;
                image.color = LockedColor;
                var layoutElement = dot.AddComponent<UnityEngine.UI.LayoutElement>();
                layoutElement.preferredWidth = 32f;
                layoutElement.preferredHeight = 30;
                layoutElement.flexibleWidth = 0f;
            }

            return row;
        }

        static UnityEngine.Sprite _circleSprite;

        public static UnityEngine.Sprite CircleSprite()
        {
            if (_circleSprite != null) return _circleSprite;
            const int size = 64;
            var tex = new Texture2D(size, size, TextureFormat.RGBA32, false);
            var center = (size - 1) / 2f;
            for (var y = 0; y < size; y++)
            {
                for (var x = 0; x < size; x++)
                {
                    var d = Vector2.Distance(new Vector2(x, y), new Vector2(center, center));
                    tex.SetPixel(x, y, d <= size * 0.46f ? Color.white : Color.clear);
                }
            }
            tex.Apply();
            _circleSprite = UnityEngine.Sprite.Create(tex, new Rect(0, 0, size, size), new Vector2(0.5f, 0.5f), 100f);
            _circleSprite.name = "MuralDot";
            return _circleSprite;
        }

        public static readonly Color LockedColor = new(0.55f, 0.5f, 0.58f, 0.5f);
        public static readonly Color UnlockedColor = new(0.42f, 0.25f, 0.63f, 1f);

        /// <summary>Applies the mural projection from WorldState.secrets (kept, world-owned truth).</summary>
        public static void RefreshMural(GameObject mural, WorldState world)
        {
            var ids = new Dictionary<string, string>
            {
                ["safe"] = "apartment-secret-safe",
                ["market"] = "market-secret-compartment",
                ["salon"] = "salon-secret-gala",
                ["combo"] = "secret-controller-pizza",
            };
            foreach (var (key, secretId) in ids)
            {
                var dot = mural.transform.Find($"Discovery-{key}");
                if (dot == null) continue;
                var unlocked = world.Secrets.TryGetValue(secretId, out var value) && value;
                dot.GetComponent<Image>().color = unlocked ? UnlockedColor : LockedColor;
            }
        }
    }

    public sealed class SafeAreaLayout : MonoBehaviour
    {
        Rect _lastSafeArea;
        Vector2 _lastResolution;

        void OnEnable() => ApplyCurrent();

        void Update()
        {
            if (_lastSafeArea != UnityEngine.Screen.safeArea || _lastResolution.x != UnityEngine.Screen.width || _lastResolution.y != UnityEngine.Screen.height)
                ApplyCurrent();
        }

        public void ApplyCurrent() => Apply(UnityEngine.Screen.safeArea, new Vector2(UnityEngine.Screen.width, UnityEngine.Screen.height));

        public void Apply(Rect safeArea, Vector2 resolution)
        {
            var rect = (RectTransform)transform;
            _lastSafeArea = safeArea;
            _lastResolution = resolution;
            if (resolution.x <= 0f || resolution.y <= 0f)
            {
                rect.anchorMin = Vector2.zero;
                rect.anchorMax = Vector2.one;
            }
            else
            {
                rect.anchorMin = new Vector2(safeArea.xMin / resolution.x, safeArea.yMin / resolution.y);
                rect.anchorMax = new Vector2(safeArea.xMax / resolution.x, safeArea.yMax / resolution.y);
            }
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;
        }
    }
}
