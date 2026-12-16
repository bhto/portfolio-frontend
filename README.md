# Portfolio Frontend

Portfolio personnel (Vite + TypeScript + Tailwind).

## Développement

```bash
npm install
npm run dev
```

## Configuration

Copier `.env.example` vers `.env` puis renseigner les variables utiles :

- `VITE_ANALYTICS_URL` (optionnel) : endpoint HTTP qui reçoit les événements analytics en `POST` JSON. Si vide, aucun appel réseau n'est fait (log console en dev).
- `VITE_VISITOR_KEY` / `VITE_VISITOR_URL` : ping de visite existant (optionnel).
- `VITE_EMAIL_PUBLIC_KEY`, `VITE_EMAIL_SERVICE_ID`, `VITE_EMAIL_TEMPLATE_ID` : configuration EmailJS du formulaire de contact.
- `VITE_ROLLBACK_ADDRESS` (optionnel) : webhook appelé après envoi (confirmation côté backend).
- `VITE_CONTACT_EMAIL`, `VITE_CALENDLY_URL`, `VITE_WHATSAPP_URL` : liens de contact affichés sur le site.

## Analytics (respect vie privée)

Événements émis : `page_view`, `cta_contact_click`, `cta_booking_click`, `cta_whatsapp_click`, `cta_social_click`, `cta_project_click`, `contact_form_submit`, `contact_form_success`, `contact_form_error`.

Chaque événement inclut l'attribution disponible : `referrer`, `landing_page`, et paramètres UTM (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`). Aucune IP n'est collectée côté front.

Pour exclure son propre trafic (tests) : ouvrir le site avec `?ignore_me=1` (persisté en localStorage). Pour réactiver : `?ignore_me=0`.

## Build

```bash
npm run build
```
