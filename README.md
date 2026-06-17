# Freebuff Account Manager

> **fbacc** — Manage multiple Freebuff accounts from your terminal with a modern TUI built with [OpenTUI](https://github.com/opentui/react).
>
> **fbacc** — Gestiona multiples cuentas de Freebuff desde tu terminal con una interfaz TUI moderna construida con [OpenTUI](https://github.com/opentui/react).

![License](https://img.shields.io/github/license/estrosebas/freebuff-account-manager)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![Bun](https://img.shields.io/badge/Bun-1.x-black)

---

## Features / Funcionalidades

- **Extract session / Extraer sesion** — Save the active Freebuff session with a custom name / Guarda la sesion activa de Freebuff con un nombre personalizado
- **Restore account / Restaurar cuenta** — Switch between saved accounts instantly / Cambia entre cuentas guardadas al instante
- **Rename accounts / Renombrar cuentas** — Change the name of your saved accounts / Cambia el nombre de tus cuentas guardadas
- **View API quota / Ver quota de API** — Check your daily session usage per model / Muestra el uso de sesiones del dia por modelo
- **Logout / Cerrar sesion** — Clear the active session to log in manually / Limpia la sesion activa para iniciar sesion manualmente
- **Delete accounts / Eliminar cuentas** — Permanently remove saved accounts / Borra cuentas guardadas permanentemente

---

## Screenshot / Captura

![Freebuff Account Manager](images/foto-menu.png)

---

## Installation / Instalacion

### Requirements / Requisitos

- [Bun](https://bun.sh/) v1.x
- Freebuff CLI installed / Freebuff CLI instalado

### Global (via npm) / Global (via npm)

```bash
npm install -g freebuff-account-manager
fbacc
```

After this, just type `fbacc` anywhere in your terminal. No profile setup needed.

Despues de esto, solo escribe `fbacc` en cualquier terminal. No necesitas configurar el profile.

### Local (development / desarrollo)

```bash
git clone https://github.com/estrosebas/freebuff-account-manager.git
cd freebuff-account-manager
bun install
bun run start
```

---

## Controls / Controles

| Key / Tecla | Action / Accion |
|---|---|
| `Up` / `Down` (`↑` / `↓`) | Navigate options / Navegar entre opciones |
| `Enter` | Select / Confirm / Seleccionar / Confirmar |
| `Esc` | Go back / Cancel / Volver / Cancelar |
| `q` | Quit / Salir de la aplicacion |

---

## Stack / Tecnologias

- **Runtime:** [Bun](https://bun.sh/)
- **UI:** [OpenTUI](https://opentui.com/) (React-based TUI framework)
- **Language / Lenguaje:** TypeScript 5.7
- **ASCII Art:** [figlet](https://www.npmjs.com/package/figlet)

---

## License / Licencia

GNU General Public License v3.0 — see [LICENSE](LICENSE) / ver [LICENSE](LICENSE).

## Author / Autor

**estrosebas** — [GitHub](https://github.com/estrosebas)
