# Rapid Quiz — Frontend (Vue 3 SPA)

5 farklı kategoride, soru başı **5 saniye** süreli ve hız bonuslu **Rapid Quiz** bilgi yarışmasının web arayüzü.

## Teknoloji Yığını
- **Vue 3.5** (Composition API) · **Vite 8** · **Pinia 3** · **Vue Router 4**
- **Tailwind CSS 4** (`@tailwindcss/vite`) · **Vitest 5** · **lucide-vue-next**
- **Tema:** Vibrant Modern Light (`#F8FAFC` / `#FFFFFF`, `#6366F1` İndigo & `#8B5CF6` Mor)

## Ekranlar
- **Ana Ekran (`/`):** 5 canlı kategori kartı, 3 adımlı özet şerit ve Skorboard bağlantısı.
- **Oyun Ekranı (`/play/:categorySlug`):** PoW güvenlik doğrulaması sonrası rastgele 20 soru, `requestAnimationFrame` akıcı 5s geri sayım barı, süre bitince otomatik `null` gönderimi, klavye kısayolları (`A–D` / `1–4`) ve 800ms doğru/yanlış mikro-animasyonu.
- **Sonuç Ekranı (`/result`):** Konfeti kutlaması, skor/doğru özeti, şüpheli oturum uyarısı, takma ad validasyonlu skor kaydı ve `Genel` / `Kategori` sıralama kartları.
- **Skorboard (`/leaderboard`):** `Genel Top 10` ve 5 kategori sekmesi, ilk 3 için altın/gümüş/bronz madalyalar ve oyuncunun kendi skoru için `"Sen"` vurgusu.

## Hızlı Başlangıç
> Windows PowerShell'de betik çalıştırma ilkesi `npm.ps1`'i engelliyorsa `npm` yerine `npm.cmd` kullanabilirsiniz.

```bash
cp .env.example .env
npm ci
npm run dev
```
Varsayılan geliştirme adresi: `http://localhost:5173` (Backend: `http://localhost:8000/api/v1`).

## Test & Production Build
```bash
npm run test     # Vitest birim testleri
npm run build    # dist/ çıktısı (Static Site)
npm run preview  # Derlenen çıktıyı lokalde önizle
npm audit        # Bağımlılık güvenlik taraması
```

## Ortam Değişkeni
| Değişken | Açıklama |
| --- | --- |
| `VITE_API_BASE_URL` | Backend REST API kök adresi (ör. `https://<backend-domain>/api/v1`). Build sırasında gömülür. |

## DigitalOcean Static Site Deploy Kılavuzu
1. DigitalOcean → **App Platform** → **Create App** → `berkkarasuluman/RapidQuizFrontend` reposunu (`master` branch) seçin.
2. Bileşen türünü **Static Site** olarak ayarlayın:
   - **Build Command:** `npm ci && npm run build`
   - **Output Directory:** `dist`
   - **Catchall Document (SPA Routing):** `index.html` *(Vue Router `history` modunun 404 vermemesi için zorunludur)*
3. **Environment Variables (Build Time):** `VITE_API_BASE_URL=https://<backend-domain>/api/v1`
4. Deploy tamamlandığında backend servisindeki `CORS_ALLOWED_ORIGINS` ve `CSRF_TRUSTED_ORIGINS` değişkenlerine frontend domain'inizi (`https://<frontend-domain>`) ekleyin.
