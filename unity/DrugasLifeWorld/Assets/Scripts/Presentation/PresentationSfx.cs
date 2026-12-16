using UnityEngine;

namespace Drugas.Presentation
{
  /// <summary>Procedural SFX for the presentation feel-kit: generated blips, no imported assets.</summary>
  public static class PresentationSfx
  {
    public enum Cue { Accept, Reject, Elevator, Discovery, Gift }

    static AudioSource _source;

    public static void Play(Cue cue)
    {
      var clip = BuildClip(cue);
      if (clip == null) return;
      EnsureSource().PlayOneShot(clip);
    }

    static AudioSource EnsureSource()
    {
      if (_source != null) return _source;
      var go = new GameObject("PresentationSfx", typeof(AudioSource));
      Object.DontDestroyOnLoad(go);
      _source = go.GetComponent<AudioSource>();
      _source.playOnAwake = false;
      return _source;
    }

    static AudioClip BuildClip(Cue cue)
    {
      const int sampleRate = 44100;
      switch (cue)
      {
        case Cue.Accept:
          return Blip(sampleRate, 0.12f, new[]
          {
            (0f, 660f), (0.06f, 990f),
          });
        case Cue.Reject:
          return Blip(sampleRate, 0.1f, new[]
          {
            (0f, 220f), (0.05f, 180f),
          });
        case Cue.Elevator:
          return Sweep(sampleRate, 0.28f, "sfx-elevator", 320f, 640f);
        case Cue.Discovery:
          return Blip(sampleRate, 0.34f, new[]
          {
            (0f, 660f), (0.09f, 880f), (0.18f, 1174f),
          });
        case Cue.Gift:
          return Blip(sampleRate, 0.34f, new[]
          {
            (0f, 523f), (0.11f, 784f), (0.22f, 1046f),
          });
        default:
          return null;
      }
    }

    static AudioClip Blip(int sampleRate, float length, (float at, float hz)[] steps)
    {
      var samples = new float[Mathf.CeilToInt(length * sampleRate)];
      for (var i = 0; i < steps.Length; i++)
      {
        var start = Mathf.CeilToInt(steps[i].at * sampleRate);
        var end = i + 1 < steps.Length ? Mathf.CeilToInt(steps[i + 1].at * sampleRate) : samples.Length;
        var hz = steps[i].hz;
        var span = end - start;
        for (var s = start; s < end && s < samples.Length; s++)
        {
          var t = (s - start) / (float)span;
          var envelope = Mathf.Clamp01(1f - t * 0.55f) * Mathf.Clamp01(t * 12f);
          samples[s] = Mathf.Sin(2f * Mathf.PI * hz * (s / (float)sampleRate)) * 0.22f * envelope;
        }
      }

      var clip = AudioClip.Create("sfx-blip", samples.Length, 1, sampleRate, false);
      clip.SetData(samples, 0);
      return clip;
    }

    static AudioClip Sweep(int sampleRate, float length, string name, float fromHz, float toHz)
    {
      var samples = new float[Mathf.CeilToInt(length * sampleRate)];
      for (var s = 0; s < samples.Length; s++)
      {
        var t = s / (float)samples.Length;
        var hz = Mathf.Lerp(fromHz, toHz, t);
        var envelope = Mathf.Clamp01(t * 8f) * Mathf.Clamp01((1f - t) * 4f);
        samples[s] = Mathf.Sin(2f * Mathf.PI * hz * (s / (float)sampleRate)) * 0.18f * envelope;
      }

      var clip = AudioClip.Create(name, samples.Length, 1, sampleRate, false);
      clip.SetData(samples, 0);
      return clip;
    }
  }
}
