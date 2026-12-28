# Jello Battery Card

[English](README.md) | **Română**

[![hacs](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)

Card animat pentru baterii în Home Assistant: invertoare, acumulatori, telefoane, orice are un senzor de SOC.

![Baterii verticale](images/ro/vertical.png)

## Funcții
- 3 modele: clasic, dreptunghiular, telefon
- Lichid animat, bule și picături la încărcare
- Una sau mai multe baterii, pe oricâte coloane
- Aspect vertical sau orizontal, înălțime setabilă
- Teme: după Home Assistant, neon, gradient
- Culori și praguri configurabile, alertă la nivel scăzut
- Timp estimat și energie rămasă (cu capacitate și senzor de putere)
- Editor vizual, fără YAML
- Română și engleză

### Modele
![Modele](images/ro/models.png)

### Aspect orizontal
![Orizontal](images/ro/horizontal.png)

### Tema neon
![Neon](images/ro/neon.png)

## Instalare prin HACS
1. HACS → ⋮ → **Custom repositories**.
2. Adaugă `https://github.com/jello1974/jello-battery-card`, tip **Dashboard**.
3. Caută **Jello Battery Card** și apasă **Download**.
4. Reîncarcă pagina cu Ctrl+F5.

## Instalare manuală
Copiază `dist/jello-battery-card.js` în `/config/www/` și adaugă resursa `/local/jello-battery-card.js` de tip **JavaScript module**.

## Exemplu
```yaml
type: custom:jello-battery-card
title: Baterii
columns: 2
batteries:
  - name: Casa
    soc: sensor.battery_soc
    power: sensor.battery_power
    capacity: 10
    voltage: sensor.battery_voltage
  - name: Telefon
    soc: sensor.iphone_battery_level
    state: sensor.iphone_battery_state
```

## Opțiuni card
| Opțiune | Implicit | Descriere |
|---|---|---|
| `title` | | Titlul cardului |
| `language` | `auto` | `auto` (limba din Home Assistant) / `en` / `ro` |
| `name_mode` | `scale` | Nume lung: `scale` / `scroll` / `ellipsis` |
| `model` | `classic` | `classic` / `rect` / `phone` |
| `layout` | `vertical` | `vertical` / `horizontal` |
| `theme` | `auto` | `auto` / `neon` / `glass` |
| `columns` | `2` | Număr de coloane, fără limită |
| `height` | | Înălțimea bateriei în px (limitată de lățimea coloanei) |
| `low`, `mid` | `20`, `50` | Praguri de culoare (%) |
| `color_low`, `color_mid`, `color_high` | roșu, galben, verde | Culori hex |
| `min_soc` | `10` | SOC minim pentru estimarea descărcării |
| `idle_threshold` | `20` | Sub această putere (W) bateria e în repaus |
| `animations` | `true` | Activează animațiile |

## Opțiuni baterie
| Opțiune | Descriere |
|---|---|
| `name` | Numele afișat |
| `model` | Model propriu pentru această baterie |
| `soc` | Senzor de nivel (%) |
| `power` | Putere W/kW, pozitiv = încărcare |
| `invert_power` | Inversează semnul puterii |
| `state` | Starea bateriei (ex. Charging) |
| `capacity` | Capacitate în kWh |
| `voltage`, `current`, `temperature`, `health`, `cycles`, `charged`, `discharged` | Senzori opționali |

## Licență
MIT
