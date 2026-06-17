# Freebuff Account Manager

> **fbacc** — Gestiona múltiples cuentas de Freebuff desde tu terminal con una interfaz TUI moderna construida con [OpenTUI](https://github.com/opentui/react).

![License](https://img.shields.io/github/license/estrosebas/freebuff-account-manager)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![Bun](https://img.shields.io/badge/Bun-1.x-black)

## ✨ Funcionalidades

- **Extraer sesión** — Guarda la sesión activa de Freebuff con un nombre personalizado
- **Restaurar cuenta** — Cambia entre cuentas guardadas al instante
- **Renombrar cuentas** — Cambia el nombre de tus cuentas guardadas
- **Ver quota de API** — Muestra el uso de sesiones del día por modelo
- **Cerrar sesión** — Limpia la sesión activa para iniciar sesión manualmente
- **Eliminar cuentas** — Borra cuentas guardadas permanentemente

## 🖥️ Captura

```
╔══════════════════════════════════════════╗
║  ███████████████████████████████████     ║
║  ███████████████████████████████████     ║
║  ███████████████████████████████████     ║
║        FB - SSwitcher (ANSI Shadow)      ║
╚══════════════════════════════════════════╝

  ● Sesión activa: usuario@freebuff.com
  3 cuenta(s) guardada(s) en total

  ➤ Extraer sesion actual
    Restaurar cuenta guardada
    Ver cuentas guardadas
    ...

  ↑↓ Navegar · Enter seleccionar · Esc/q Salir
```

## 📦 Instalación

### Requisitos

- [Bun](https://bun.sh/) v1.x
- Freebuff CLI instalado

### Global (via npm)

```bash
npm install -g freebuff-account-manager
fbacc
```

### Local (desarrollo)

```bash
git clone https://github.com/estrosebas/freebuff-account-manager.git
cd freebuff-account-manager
bun install
bun run start
```

### PowerShell Profile

Agrega esto a tu `$PROFILE` para lanzarlo desde cualquier lado:

```powershell
function fbacc { pushd "$env:USERPROFILE\Desktop\freebuff-account-manager"; bun run start; popd }
```

## ⌨️ Controles

| Tecla | Acción |
|---|---|
| `↑` / `↓` | Navegar entre opciones |
| `Enter` | Seleccionar / Confirmar |
| `Esc` | Volver / Cancelar |
| `q` | Salir de la aplicación |

## 🧩 Stack

- **Runtime:** [Bun](https://bun.sh/)
- **UI:** [OpenTUI](https://opentui.com/) (React-based TUI framework)
- **Lenguaje:** TypeScript 5.7
- **ASCII Art:** [figlet](https://www.npmjs.com/package/figlet)

## 📄 Licencia

GNU General Public License v3.0 — ver [LICENSE](LICENSE).

## 👤 Autor

**estrosebas** — [GitHub](https://github.com/estrosebas)
