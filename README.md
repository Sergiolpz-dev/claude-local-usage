# Claude Usage Monitor

> Extensión de VS Code que muestra tu porcentaje de uso de Claude directamente en la barra de estado — sin salir del editor.

![VS Code](https://img.shields.io/badge/VS%20Code-1.118+-blue?logo=visualstudiocode)
![License](https://img.shields.io/badge/licencia-MIT-green)

---

## Qué hace

Añade un pequeño indicador en la barra inferior de VS Code con el porcentaje consumido de tu ventana de uso de 5 horas del plan de Claude. Pasa el ratón por encima para ver el desglose de 7 días y a qué hora se resetea el límite.

```
⚡ Claude: 20%
```

**Tooltip:**
```
Uso de Claude (ventana de 5h):
  5h:  20%  (reset: 14:00)
  7d:  29%
```

El icono cambia según te acercas al límite:

| Uso   | Icono | Estado         |
|-------|-------|----------------|
| 0–69% | `⚡`  | Normal         |
| 70–89%| `⚠️`  | Acercándose    |
| 90%+  | `❌`  | Cerca del límite |

---

## Requisitos

- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) instalado y autenticado (`claude auth login`)
- Suscripción **Claude Pro o Max** (login OAuth)
- VS Code 1.118+

> La extensión usa las credenciales que ya tienes en `~/.claude/.credentials.json`, escritas por la CLI de Claude Code al hacer login. No necesitas configurar nada más.

---

## Cómo funciona

Al activarse, la extensión:

1. Lee tu token OAuth de `~/.claude/.credentials.json`
2. Llama al endpoint `api.anthropic.com/api/oauth/usage` con ese token
3. Muestra el porcentaje `five_hour` en la barra de estado
4. Se refresca automáticamente cada 60 segundos

Todos los datos vienen directamente de la API de Anthropic usando tus credenciales locales existentes. Sin cuentas nuevas, sin API keys adicionales, sin configuración extra.

---

## Instalación

### Desde el código fuente

```bash
git clone https://github.com/tu-usuario/claude-local-usage
cd claude-local-usage
npm install
npm run compile
```

Pulsa **F5** en VS Code para lanzar la extensión en una ventana de desarrollo.

### Generar un paquete `.vsix`

```bash
npm install -g @vscode/vsce
vsce package
```

Instala el `.vsix` generado desde **Extensiones → Instalar desde VSIX…**

---

## Desarrollo

```bash
npm run compile   # Compilación única
npm run watch     # Modo watch
npm run lint      # ESLint
npm test          # Ejecutar tests
```

El proyecto usa TypeScript en modo strict. El punto de entrada es [`src/extension.ts`](src/extension.ts).

---

## Solución de problemas

**La barra muestra `Claude: Sin auth`**
→ Asegúrate de haber ejecutado `claude auth login` y completado el flujo OAuth al menos una vez.

**La barra muestra `Claude: Token expirado`**
→ Reinicia Claude Code — renovará el token automáticamente en la siguiente sesión.

**La barra muestra `Claude: Error API`**
→ Comprueba tu conexión a internet. El token también puede haber expirado; reiniciar Claude Code lo soluciona.

**No aparece el indicador**
→ El indicador está en el lado derecho de la barra de estado. Asegúrate de estar en una ventana donde la extensión se haya activado (`onStartupFinished`).

---

## Licencia

MIT
