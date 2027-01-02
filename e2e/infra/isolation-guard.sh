#!/usr/bin/env bash
# Temporary fail-closed barrier. Replace only after independently validating
# process ownership, disposable data and network isolation for the whole stack.
e2e_require_verified_isolation() {
  echo "ABORTADO: la infraestructura E2E aún no tiene aislamiento y propiedad verificables; no se realizaron operaciones." >&2
  return 1
}