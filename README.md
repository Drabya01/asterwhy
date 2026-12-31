# Asterwhy | Development preview
Static website with Programs, Pricing, How it works, FAQ, Careers, a scroll-driven learning journey integrated into the homepage and an offline invitation-only portal prototype. All text and student records are fictional examples. Registration, real account sign-in, hiring and payments are not enabled.
 
## Run locally
Open index.html or use any local static server. No build step, frameworks, external fonts, or required remote assets. All website paths are relative, compatible with GitHub Pages project subpaths. Deployment source: repository root with .nojekyll. The GitHub Pages preview is public, not an operational tutoring service. Do not upload private guidance, personal information or the Together for Health project.

## Backend
firebase-config.js defaults to disabled. firestore.rules is a proposed fail-closed read-only permission model, not an authorization claim or live deployment. Demo personas are only fictional roles. For real accounts, a separate approved project and trusted server/operator provision accounts/{uid} and explicit section slugs (tabs), plus accounts/{uid}/sections/{section}/records/{id}. No client-side writes are authorized. Review and test with a security rules emulator and approved account owners before enabling. No students' data, configuration secrets or live payment details should be committed. Individual permission grants, editing, multiple-role assignment, revocation and audit workflow still require trusted backend implementation and testing.
