# Jello Battery Card

**English** | [Română](README.ro.md)

[![hacs](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)

Animated battery card for Home Assistant: inverters, storage batteries, phones, anything with a SOC sensor.

![Vertical batteries](images/en/vertical.png)

## Features
- 3 models: classic, rectangular, phone
- Animated liquid, bubbles and drops while charging
- One or more batteries, in any number of columns
- Vertical or horizontal layout, adjustable height
- Themes: follow Home Assistant, neon, gradient
- Configurable colors and thresholds, low level alert
- Estimated time and remaining energy (needs capacity and a power sensor)
- Visual editor, no YAML needed
- English and Romanian

### Models
![Models](images/en/models.png)

### Horizontal layout
![Horizontal](images/en/horizontal.png)

### Neon theme
![Neon](images/en/neon.png)

## Installation with HACS
1. HACS → ⋮ → **Custom repositories**.
2. Add `https://github.com/jello1974/jello-battery-card`, type **Dashboard**.
3. Search for **Jello Battery Card** and click **Download**.
4. Reload the page with Ctrl+F5.

## Manual installation
Copy `dist/jello-battery-card.js` to `/config/www/` and add the resource `/local/jello-battery-card.js` as **JavaScript module**.

## Example
```yaml
type: custom:jello-battery-card
title: Batteries
columns: 2
batteries:
  - name: House
    soc: sensor.battery_soc
    power: sensor.battery_power
    capacity: 10
    voltage: sensor.battery_voltage
  - name: Phone
    model: phone
    soc: sensor.iphone_battery_level
    state: sensor.iphone_battery_state
```

## Card options
| Option | Default | Description |
|---|---|---|
| `title` | | Card title |
| `language` | `auto` | `auto` (Home Assistant language) / `en` / `ro` |
| `name_mode` | `scale` | Long names: `scale` / `scroll` / `ellipsis` |
| `model` | `classic` | `classic` / `rect` / `phone` |
| `layout` | `vertical` | `vertical` / `horizontal` |
| `theme` | `auto` | `auto` / `neon` / `glass` |
| `columns` | `2` | Number of columns, no limit |
| `height` | | Battery height in px (limited by column width) |
| `low`, `mid` | `20`, `50` | Color thresholds (%) |
| `color_low`, `color_mid`, `color_high` | red, amber, green | Hex colors |
| `min_soc` | `10` | Minimum SOC for the discharge estimate |
| `idle_threshold` | `20` | Below this power (W) the battery is idle |
| `animations` | `true` | Enable animations |

## Battery options
| Option | Description |
|---|---|
| `name` | Displayed name |
| `model` | Model for this battery only |
| `soc` | Level sensor (%) |
| `power` | Power in W/kW, positive = charging |
| `invert_power` | Invert the power sign |
| `state` | Battery state (e.g. Charging) |
| `capacity` | Capacity in kWh |
| `voltage`, `current`, `temperature`, `health`, `cycles`, `charged`, `discharged` | Optional sensors |

## License
MIT
