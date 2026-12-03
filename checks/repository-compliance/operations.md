# Operar checks y extensiones

Desde la raíz del consumidor, `bash .harness/check.sh --help` descubre los comandos.
Para comprobar estructura e instalación:

```bash
bash .harness/check.sh --scope context
bash .harness/check.sh --scope documentation
bash .harness/check.sh --scope installation
```

Sin `--scope` se ejecutan los checks integrados aplicables. `--json` estructura
stdout. Salida 0 significa aprobado, 1 incumplimiento y 2 error de configuración o
ejecución.

## Skills del proyecto

Las skills propias viven en `.harness/project/skills/<nombre>/SKILL.md`, con
`name`, `description` y referencias relativas dentro de su directorio. La actualización
genera sus copias como `project-<nombre>` para Codex y Claude. Para comprobar las
fuentes locales, usar `bash .harness/check.sh --scope extensions`. Una policy local se enlaza
desde `.harness/project/README.md`; aplica la precedencia del router y no debilita
políticas corporativas. Ver [precedencia](../../policies/precedence.md).

Fallos de hashes/ownership se investigan en la instalación; nunca corregirlos
editando el núcleo generado. La operación de actualización se descubre en
`bash .harness/update.sh --help` y en `.harness/README.md` del consumidor.
