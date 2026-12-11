# Lencer Eye Care: Spring Boot + 3D website

*Clear Vision | Better Life.* Website for Lencer Eye Care, Devanahalli. It has a Three.js 3D hero (a pair of spectacles built from geometry), 3D tilt cards and a 3D brand carousel. The forms save to a database through a small REST API, and there is a password-protected `/admin` page.

## Stack
- Java 17, Maven, Spring Boot 3.2 (web, data-jpa, validation, security, thymeleaf)
- H2 file database at `./data/lencerdb`, and prescription uploads in `./uploads`
- Front end: plain HTML/CSS/JS in `src/main/resources/static`, with Three.js 0.160 loaded from the jsDelivr CDN as an ES module

## Run locally
Requires JDK 17+ and Maven 3.9+.

```bash
mvn spring-boot:run
```
Then open **http://localhost:8080**. The admin page is at **http://localhost:8080/admin**.

To build a jar instead: `mvn package`, then `java -jar target/lencer-eye-care-1.0.0.jar`.

> ⚠️ **Change the admin login.** The default in `application.properties` is `admin` / `change-me-now`. Set your own with environment variables:
> `LENCER_ADMIN_USERNAME=... LENCER_ADMIN_PASSWORD=... mvn spring-boot:run`
> The admin page shows a warning while the default password is in use.

## API
| Method | Path | Who | Body |
|---|---|---|---|
| POST | `/api/bookings` | public | JSON: name, mobile, altMobile, age, date (yyyy-MM-dd), timeSlot, visitType (`At shop` / `Home visit`), street, area, landmark, pincode, city, latitude, longitude, wearsGlasses (`Yes` / `No` / `Contact lenses`) |
| POST | `/api/orders` | public | multipart: `order` (JSON part: name, mobile, altMobile, email, items[{productName, quantity}], deliveryMode, address fields, latitude, longitude, prescriptionOption, notes, paymentMethod `UPI` / `Card` / `Cash on delivery`) plus an optional `prescription` file (image or PDF, max 10 MB) |
| POST | `/api/messages` | public | JSON: name, phone, message |
| GET | `/api/bookings`, `/api/orders`, `/api/messages` | admin only | lists, newest first |

The time slots are 10–12, 12–2, 2–4, 4–6 and 6–8 (sent as `10:00 AM – 12:00 PM` and so on). The address is required for a home visit or home delivery. Validation errors come back as `400 {"error": "...", "fields": {...}}`.

**Payment is a demo only.** The customer picks UPI, card or cash on delivery; nothing is charged and no card details are collected. Connect a real gateway (for example Razorpay) before taking payments.

## Project layout
```
src/main/java/com/lencer/eyecare/
  LencerApplication.java
  config/SecurityConfig.java     admin login (in-memory), route rules
  model/                         EyeTestBooking, SpectacleOrder (+ OrderItem), ContactMessage
  repo/                          Spring Data repositories
  web/ApiController.java         REST endpoints
  web/AdminController.java       /admin page and prescription downloads
  web/UploadStorage.java         saves uploads to ./uploads
src/main/resources/
  application.properties
  templates/admin.html
  static/index.html, css/, js/app.js, js/hero3d.js, images/
```

## Deploy

### Render (free tier, from GitHub)
1. Push this folder to a GitHub repo.
2. In Render, go to **New → Blueprint** and pick the repo. `render.yaml` creates a free Docker web service, and the `Dockerfile` builds it in two stages (Maven, then a JRE).
3. The admin password is generated for you. Find it under the service's **Environment** tab, or set your own there.

> ⚠️ **Free-tier storage is not permanent.** The H2 file database (`./data`) and the uploaded prescriptions (`./uploads`) live on the container's own disk. They **reset on every redeploy**, and may also be lost when the free instance sleeps and restarts. For real use, add a Render persistent disk (paid) mounted at `/app/data` and `/app/uploads`, or switch the datasource to a hosted PostgreSQL or MySQL database (add the driver, then set `spring.datasource.url` and the related settings). A free instance also sleeps when idle, so the first visit after a quiet spell is slow.

### Any other server or VPS
- Run `java -jar lencer-eye-care-1.0.0.jar` behind Nginx or Apache with HTTPS. Set the `PORT`, `LENCER_ADMIN_USERNAME` and `LENCER_ADMIN_PASSWORD` environment variables.
- Back up `./data` and `./uploads`.

### PHP-only hosting (InfinityFree)
InfinityFree cannot run Java. Use the separate `Lencer_Eye_Care_PHP_InfinityFree.zip` (PHP 8 + MySQL) instead.

## Still to confirm
- Shop hours are shown as "to be confirmed".
- Instagram and Facebook are shown by name ("lencer eye care") without links, until the exact profile URLs are confirmed.
