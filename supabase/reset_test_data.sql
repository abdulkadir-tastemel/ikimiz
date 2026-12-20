-- =============================================================================
-- İkimiz — Sürpriz Öncesi Tüm Test Verilerini Temizleme Scripti
-- İsterseniz Supabase Dashboard > SQL Editor kısmında tek tıkla çalıştırarak
-- eski deneme odalarını, test adımlarını, çizimleri, dürtmeleri ve kapsülleri
-- tamamen temizleyebilirsiniz.
-- =============================================================================

truncate table
  public.nudges,
  public.time_capsules,
  public.daily_hearts,
  public.canvas_notes,
  public.geofences,
  public.profiles,
  public.couples
cascade;

-- Not: Storage > capsules bucket içindeki deneme fotoğraf/ses dosyalarını da
-- isterseniz Supabase Dashboard > Storage > capsules klasöründen seçip silebilirsiniz.
