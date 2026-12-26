# Security
Use synthetic records only. Browser profiles share all tabs under the origin. Role preview does not enforce access control. Production would need authenticated tenants, least privilege, server validation and secure audit retention.

Run npm audit and review dependency changes. Inspect source and dist for exposed credentials without publishing secret values. Inspect HTTPS response headers for CSP, frame restrictions, HSTS, nosniff, referrer and permissions policies. See /security for control scope. These checks do not certify the application.
