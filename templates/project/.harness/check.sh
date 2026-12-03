#!/usr/bin/env bash
set -euo pipefail
if [[ $# -eq 1 && ($1 == --help || $1 == -h) ]]; then
  cat <<'HELP'
Usage: bash .harness/check.sh [--setup] [--scope NAME] [--json]
--setup prepares managed tools before checks (explicit download).
Scopes: context, documentation, installation, extensions, security, deployment, secrets.
Built-ins use native Node; security needs Gitleaks and encrypted dotenv needs SOPS.
Guide: .harness/core/checks/repository-compliance/operations.md
Exit: 0 passed, 1 violations, 2 configuration/execution error.
HELP
  exit 0
fi
root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
# shellcheck source=templates/project/.harness/environment.sh
source "$root/.harness/environment.sh"
harness_require_tools bash git || exit 2
arguments=()
scope_seen=false
json_seen=false
setup_seen=false
while (($#)); do
  case "$1" in
    --scope)
      if [[ $scope_seen == true ]]; then
        printf '%s\n' 'Duplicate --scope' >&2
        exit 2
      fi
      [[ $# -ge 2 && -n "$2" && "$2" != --* ]] || {
        printf '%s\n' '--scope requires a value' >&2
        exit 2
      }
      scope_seen=true
      arguments+=(--scope "$2")
      shift 2
      ;;
    --json)
      if [[ $json_seen == true ]]; then
        printf '%s\n' 'Duplicate --json' >&2
        exit 2
      fi
      json_seen=true
      arguments+=(--json)
      shift
      ;;
    --setup)
      if [[ $setup_seen == true ]]; then
        printf '%s\n' 'Duplicate --setup' >&2
        exit 2
      fi
      setup_seen=true
      shift
      ;;
    *)
      printf 'Unknown option: %s\n' "$1" >&2
      exit 2
      ;;
  esac
done
if [[ $setup_seen == true ]]; then bash "$root/.harness/setup.sh" >&2; fi
harness_require_node || exit 2
exec node "$root/.harness/core/runtime/tooling/harness-check.mjs" --root "$root" "${arguments[@]}"
