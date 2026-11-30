# Brazilian Portuguese and French — 30 November 2026

Supported UI language IDs: `es`, `en`, `ro`, `pt`, `fr`. Portuguese uses `pt-BR`
formatting; French follows a supported regional device locale or `fr-FR`.
Account selection overrides the device; unsupported languages fall back to English.
Changing language never changes a group's persisted currency or user content.
English remains the authoritative legal version in all translated documents.

## Implementation

- Static catalogs for web and React Native, language pickers, CAPTCHA copy,
  landing, Help Center and terms/privacy/deletion pages.
- `additional-copy.js` contains static translations of public interface copy.
  No translation API is called by the app, and no user text is submitted for translation.
- Template slots, HTML tags and email template variables are preserved.
- English fallback when a message has not yet been translated.
- Existing screenshot illustrations remain English for the two new locales;
  live interface text, captions and accessible descriptions are localized.
- The existing three languages are retained. Unsupported-language test fixtures
  now use German instead of French.

The new translations were generated automatically, with core authentication,
financial-action and navigation labels checked/adjusted. They have not been
reviewed in full by native speakers or a lawyer. Review terminology and legal
translations before treating them as professionally validated localizations.

## Server and store activation

- Web changes can be deployed through the existing GitHub Pages main branch.
- Android source includes the languages; existing installations require a new
  signed app release. A Metro JS bundle is not an APK/AAB or a store submission.
- Supabase email templates and the recovery subject now include `pt` and `fr`.
  Install templates/subject in the actual Supabase Auth configuration separately;
  committing these files does not change production emails. Check live delivery
  with dedicated test accounts after activation.
- Existing deployed push schemas accept only `es`, `en`, `ro`. New UI languages
  register push subscriptions in English for compatibility. In-app notices use
  the selected UI language. Full PT/FR push delivery requires coordinated SQL
  constraint/RPC and Edge dispatcher updates; none was applied to production.
- OCR language models remain English/Spanish/Romanian; manual amount entry is
  available. UI localization does not add Portuguese/French OCR models.
- App Store/Google Play listing copy below is prepared, not submitted. Distribution
  accounts, native review and actual screenshots in each language are still needed.

## Suggested store copy

### Português (Brasil)

**Name:** DivZplit

**Short description:** Divida despesas e organize viagens, compras e planos em grupo.

**Description:**
Organize as despesas e os planos do seu grupo em um só lugar. Crie um grupo para
uma viagem, uma casa compartilhada ou um encontro com amigos. Registre quem
pagou, divida os valores e acompanhe os saldos.

Organize tarefas, listas de compras e votações. Consulte a atividade do grupo e
anote os pagamentos feitos fora do aplicativo. O DivZplit registra as despesas
e os acertos: não movimenta dinheiro nem faz transferências bancárias.

Disponível em português do Brasil, francês, inglês, espanhol e romeno.
Cadastro a partir de 16 anos. Política de privacidade:
https://divzplit.com/privacidad/pt/

### Français

**Name:** DivZplit

**Short description:** Partagez les dépenses et organisez vos voyages et projets en groupe.

**Description:**
Retrouvez les dépenses et les projets de votre groupe au même endroit. Créez
un groupe pour un voyage, une colocation ou une sortie entre amis. Notez qui
a payé, répartissez les montants et consultez les soldes.

Organisez les tâches, les listes de courses et les votes. Consultez l'activité
du groupe et enregistrez les paiements effectués en dehors de l'application.
DivZplit enregistre les dépenses et les remboursements : il ne déplace pas
d'argent et n'effectue pas de virements bancaires.

Disponible en français, portugais du Brésil, anglais, espagnol et roumain.
Inscription à partir de 16 ans. Politique de confidentialité :
https://divzplit.com/privacidad/fr/

## Verification

`npm test`, `npm run check`, `cd native && npm test`, and
`python3 tests/new_languages_browser.py` (local server, isolated Auth/RPC fixtures).
The new checks cover regional detection, catalog coverage and placeholders,
English fallback, opaque user values, legal links, native picker labels,
localized account flow, persisted preference and unchanged RON amounts.
No live account, payment, email or production database was used.
