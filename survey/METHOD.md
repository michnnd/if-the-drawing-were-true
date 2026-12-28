# How the diagrams were chosen and measured

Survey date: 28 December 2026. Everything here can be repeated with the files in `scripts/`.

## Rule (written before any search or measurement)

Source: Wikimedia Commons search API, file namespace, default relevance order, files of type bitmap or drawing.

Search terms and quotas (first N accepted per term, in the order returned; 50 results fetched per term):

| kind | term | quota |
|---|---|---|
| moon | lunar phases diagram | 5 |
| moon | lunar eclipse diagram | 5 |
| moon | solar eclipse diagram | 5 |
| moon | tides moon diagram | 5 |
| moon | moon orbit diagram | 5 |
| moon | earth moon system diagram | 5 |
| sun | seasons earth sun diagram | 4 |
| sun | earth orbit sun diagram | 4 |
| sun | sun earth eclipse diagram | 4 |

Terms are worked through in this order. If a term runs out before its quota, the shortfall is filled from the next results of the following terms of the same kind.

Include a file when all are true:
1. A drawn teaching diagram, not a photograph, film, animation, map, chart or table.
2. Both bodies of the pair are drawn as circles in one continuous view. A body cut by the picture edge or by a shadow counts only if enough of its outline shows to fit a circle.
3. Each circle has a radius of at least 2 px at 1000 px width.
4. Licence is public domain, CC0, CC BY or CC BY-SA. Dual licences count if one of them qualifies.
5. PNG, JPG or SVG, at least 400 px wide (SVG: any).
6. Not the same drawing as one already accepted (translation, recolour, crop, new version). Different drawings by one author are allowed.
7. A file is used once only. Terms for "moon" come first.

To-scale diagrams and diagrams marked "not to scale" are both included and the note is recorded.

Which circles:
- Several Moons on one orbit: the first Moon clockwise from the top (12 o'clock itself counts as first), seen from the Earth. If there is a second ring showing how each phase looks, the ring on the orbit is used, not the "appearance" ring.
- Several Earths around one Sun: the first Earth clockwise from the top, seen from the Sun.
- Several panels: the first panel in reading order that shows both bodies.
- Radius: outer edge of the disc, without glow, rays, atmosphere, tidal bulge or label ring.
- Orbit drawn in perspective: measured as drawn, and flagged `perspective: true`, because foreshortening shortens some distances.

(The rule above is copied unchanged from `work/rule_before.md`, saved before the first search.)

## Decisions the rule did not cover (made while looking, before computing any ratio)

- moon_04 shows nine Earths along the Earth's own orbit: the leftmost Earth and its Moon were used.
- moon_26 (to scale) shows the Moon at minimum, mean and maximum distance on one line: the highlighted mean one was used.
- moon_18 has a pale ring around the disc labelled Earth: the disc was measured, without the ring.
- moon_19 draws the Earth as two concentric circles: the outer one was used.
- A file that Wikimedia could not render was skipped and logged.

## Result

| kind | diagrams | median times too close | lowest | highest | median size ratio | true size ratio | with a scale note |
|---|---|---|---|---|---|---|---|
| Earth and Moon | 30 | 15.48 | 0.98 | 40.89 | 0.39 | 0.273 | 7 |
| Sun and Earth | 12 | 3709 | 806 | 11845 | 1.29 | 109.2 | 2 |

`times_too_close` = true distance in Earth radii / drawn distance in drawn Earth radii (centre to centre). True values used: Moon 60.3 Earth radii away, radius 0.273; Sun 23,481 Earth radii away, radius 109.2.
3 of the 30 Earth-Moon diagrams are really to scale. Without them the median is 16.1 and the lowest is 4.75.

## Measuring

Images are Wikimedia's own renderings, at most 1000 px wide (files 1280 px wide were reduced to 1000). Small originals were taken at Wikimedia's standard 960 or 500 px step, or as they are at 500 px or less, so 10 pictures are narrower than 1000 px; w and h give the real size. Rough circles were read by eye from a grid, then `scripts/refine.py` found the strongest colour edges along 180 rays and fitted a circle. Every circle was checked on enlarged overlays (`work/fit_*.png`, `contact_moon.png`, `contact_sun.png`). Where the fit caught a wrong edge, the circle was set by hand (`work/manual.json`).
x and y are in pixels from the top left corner.

## Error estimate

Eight diagrams (random, fixed seed) were measured again by eye from new enlargements with a ruler and no overlay (`work/blind.png`). The same worker did both, so this tests the reading, not the choice of circle.

| diagram | distance in Earth radii, first | second | difference |
|---|---|---|---|
| moon_08 | 6.42 | 6.22 | -3.1 % |
| moon_21 | 3.83 | 3.84 | +0.3 % |
| sun_03 | 6.27 | 6.19 | -1.3 % |
| sun_10 | 8.6 | 8.59 | -0.1 % |
| moon_07 | 2.47 | 2.47 | +0.0 % |
| moon_15 | 5.29 | 5.18 | -2.1 % |
| sun_06 | 28.67 | 27.83 | -2.9 % |
| moon_27 | 59.11 | 59.19 | +0.1 % |

Average difference: centre distance 0.1 % (worst 0.4 %), Earth radius 1.3 % (worst 3.2 %), second body's radius 3.0 % (worst 7.8 %), distance in Earth radii 1.2 % (worst 3.1 %).
So `times_too_close` is good to about 3 %, `size_ratio` to about 8 % for very small or outlined discs. After this check moon_08 and moon_15 (both circles) and moon_27 (Moon) were replaced by the second reading. The table shows the values before that.
Much larger doubts come from choosing the circle. They are in the `doubt` field: moon_18 would be about 24 % higher and moon_19 about a third lower with the other choice.

## Limits

- This is a sample of what one search engine returned on one day, not of all textbooks. Search order can change.
- Four of the 12 Sun-Earth diagrams use a tilted view (`perspective: true`), and one Earth-Moon diagram does. Their drawn distance depends on which Earth is taken; the rule takes the first clockwise from the top, which is often the shortest. Without them the medians are 15.2 and 3270.
- Three of the 12 Sun-Earth diagrams are from one ESA series, because the rule allows different drawings by one author.
- A scale note counts if it is in the picture, the title or the description on Commons. Text in Malayalam, Tamil, Gujarati and other languages was not fully read, so a note could have been missed.
- Commons gives no licence link for public domain files; the Public Domain Mark address was filled in. For translated files `author` is what Commons lists, sometimes only the translator. Check the file page before crediting.

## Exclusions: every result passed over before the quota was full (121)

Results after the last accepted one in each term were not used. "Same drawing" means a translation, recolour or new version.


### lunar phases diagram

Accepted ranks: 1, 23, 24, 26, 30

- 2. [Lunar-Phase-Diagram-Parsi.png](https://commons.wikimedia.org/wiki/File:Lunar-Phase-Diagram-Parsi.png): same drawing as rank 1 (Lunar-Phase-Diagram-ms.png)
- 3. [2023 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2023_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 4. [2024 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2024_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 5. [2022 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2022_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 6. [2021 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2021_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 7. [2026 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2026_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 8. [Calendario Lunar 2020.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2020.png): calendar, not an Earth-Moon diagram
- 9. [Calendario Lunar 2021.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2021.png): calendar, not an Earth-Moon diagram
- 10. [2025 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2025_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 11. [Calendario Lunar 2023.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2023.png): calendar, not an Earth-Moon diagram
- 12. [Calendario Lunar 2025.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2025.png): calendar, not an Earth-Moon diagram
- 13. [Calendario Lunar 2024.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2024.png): calendar, not an Earth-Moon diagram
- 14. [Calendario Lunar 2026.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2026.png): calendar, not an Earth-Moon diagram
- 15. [Calendario Lunar 2022.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2022.png): calendar, not an Earth-Moon diagram
- 16. [Lunar phases.svg](https://commons.wikimedia.org/wiki/File:Lunar_phases.svg): no Earth in the picture
- 17. [2020 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2020_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 18. [2019 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2019_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 19. [2016 Northern Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2016_Northern_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 20. [2017 Northern Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2017_Northern_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 21. [2018 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2018_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 22. [Tyler Junior College May 2016 31 (lunar phase diagram).jpg](https://commons.wikimedia.org/wiki/File:Tyler_Junior_College_May_2016_31_%28lunar_phase_diagram%29.jpg): photograph of a pavement
- 25. [Lunar-Phase-Diagram.png](https://commons.wikimedia.org/wiki/File:Lunar-Phase-Diagram.png): same drawing as rank 1 (Lunar-Phase-Diagram-ms.png)
- 27. [2027 Lunar Calendar.png](https://commons.wikimedia.org/wiki/File:2027_Lunar_Calendar.png): calendar, not an Earth-Moon diagram
- 28. [Calendario Lunar 2027.png](https://commons.wikimedia.org/wiki/File:Calendario_Lunar_2027.png): calendar, not an Earth-Moon diagram
- 29. [Moon phases bel.png](https://commons.wikimedia.org/wiki/File:Moon_phases_bel.png): same drawing as rank 26 (Moon phases en.jpg)

### lunar eclipse diagram

Accepted ranks: 2, 20, 34, 49, 50

- 1. [Lunar eclipse diagram - en.png](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram_-_en.png): narrower than 400 px
- 3. [Lunar eclipse diagram as.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram_as.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 4. [Lunar eclipse diagram-kn.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-kn.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 5. [Lunar eclipse diagram-ml.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-ml.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 6. [Lunar eclipse diagram-mr.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-mr.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 7. [Lunar eclipse contact diagram-hi.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_contact_diagram-hi.svg): shows the Earth's shadow, not the Earth
- 8. [Lunar eclipse contact diagram.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_contact_diagram.svg): shows the Earth's shadow, not the Earth
- 9. [Lunar eclipse diagram-en.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-en.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 10. [Lunar eclipse diagram-mk.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-mk.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 11. [Lunar eclipse diagram-hi.png](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-hi.png): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 12. [Lunar eclipse diagram-bn.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-bn.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 13. [Lunar eclipse diagram-hi.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-hi.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 14. [Lunar eclipse diagram-te.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-te.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 15. [Lunar eclipse diagram-it.png](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-it.png): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 16. [Lunar eclipse diagram-ta.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-ta.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 17. [Lunar eclipse contact diagram mk.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_contact_diagram_mk.svg): shows the Earth's shadow, not the Earth
- 18. [Lunar eclipse diagram-af.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-af.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 19. [Lunar eclipse diagram-ro.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-ro.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 21. [Lunar eclipse diagram-zh-hant.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-zh-hant.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 22. [Lunar eclipse diagram-pa.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-pa.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 23. [Lunar eclipse diagram.tif](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram.tif): format image/tiff
- 24. [Lunar eclipse diagram-zh-hans.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-zh-hans.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 25. [Lunar eclipse diagram-nl.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-nl.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 26. [Visibility Lunar Eclipse 2020-11-30.png](https://commons.wikimedia.org/wiki/File:Visibility_Lunar_Eclipse_2020-11-30.png): map or chart
- 27. [Lunar eclipse diagram-it.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-it.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 28. [Lunar eclipse diagram-fr.svg](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_diagram-fr.svg): same drawing as rank 2 (Lunar eclipse diagram-gu.svg)
- 29. [Visibility Lunar Eclipse 2027-08-17.png](https://commons.wikimedia.org/wiki/File:Visibility_Lunar_Eclipse_2027-08-17.png): map or chart
- 30. [Visibility Lunar Eclipse 2028-01-12.png](https://commons.wikimedia.org/wiki/File:Visibility_Lunar_Eclipse_2028-01-12.png): map or chart
- 31. [Geometry of a Lunar Eclipse (Artist's Illustration) (2020-30-4716).png](https://commons.wikimedia.org/wiki/File:Geometry_of_a_Lunar_Eclipse_%28Artist%27s_Illustration%29_%282020-30-4716%29.png): same drawing as rank 20 (Lunar eclipse diagram.jpg)
- 32. [Geometry of a Lunar Eclipse (Artist's Illustration) (2020-30-4716).tif](https://commons.wikimedia.org/wiki/File:Geometry_of_a_Lunar_Eclipse_%28Artist%27s_Illustration%29_%282020-30-4716%29.tif): format image/tiff
- 33. [Lunar nodes and eclipses (diagram).svg](https://commons.wikimedia.org/wiki/File:Lunar_nodes_and_eclipses_%28diagram%29.svg): no Moon disc, only its orbit
- 35. [November 8, 2022 Total Lunar Eclipse- Shadow View (SVS5032 - shadow diagram pst 202211).tiff](https://commons.wikimedia.org/wiki/File:November_8,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS5032_-_shadow_diagram_pst_202211%29.tiff): format image/tiff
- 36. [November 8, 2022 Total Lunar Eclipse- Shadow View (SVS5032 - shadow diagram utc 202211).tiff](https://commons.wikimedia.org/wiki/File:November_8,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS5032_-_shadow_diagram_utc_202211%29.tiff): format image/tiff
- 37. [November 8, 2022 Total Lunar Eclipse- Shadow View (SVS5032 - shadow diagram mst 202211).tiff](https://commons.wikimedia.org/wiki/File:November_8,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS5032_-_shadow_diagram_mst_202211%29.tiff): format image/tiff
- 38. [November 8, 2022 Total Lunar Eclipse- Shadow View (SVS5032 - shadow diagram cst 202211).tiff](https://commons.wikimedia.org/wiki/File:November_8,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS5032_-_shadow_diagram_cst_202211%29.tiff): format image/tiff
- 39. [November 8, 2022 Total Lunar Eclipse- Shadow View (SVS5032 - shadow diagram est 202211).tiff](https://commons.wikimedia.org/wiki/File:November_8,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS5032_-_shadow_diagram_est_202211%29.tiff): format image/tiff
- 40. [May 15-16, 2022 Total Lunar Eclipse- Shadow View (SVS4980 - shadow diagram utc 202205).tiff](https://commons.wikimedia.org/wiki/File:May_15-16,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS4980_-_shadow_diagram_utc_202205%29.tiff): format image/tiff
- 41. [Lunar eclipse chart-01jan09.png](https://commons.wikimedia.org/wiki/File:Lunar_eclipse_chart-01jan09.png): map or chart
- 42. [May 15-16, 2022 Total Lunar Eclipse- Shadow View (SVS4980 - shadow diagram mdt 202205).tiff](https://commons.wikimedia.org/wiki/File:May_15-16,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS4980_-_shadow_diagram_mdt_202205%29.tiff): format image/tiff
- 43. [May 15-16, 2022 Total Lunar Eclipse- Shadow View (SVS4980 - shadow diagram edt 202205).tiff](https://commons.wikimedia.org/wiki/File:May_15-16,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS4980_-_shadow_diagram_edt_202205%29.tiff): format image/tiff
- 44. [May 15-16, 2022 Total Lunar Eclipse- Shadow View (SVS4980 - shadow diagram pdt 202205).tiff](https://commons.wikimedia.org/wiki/File:May_15-16,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS4980_-_shadow_diagram_pdt_202205%29.tiff): format image/tiff
- 45. [November 8, 2022 Total Lunar Eclipse- Shadow View (SVS5032 - shadow diagram gen 202211).tiff](https://commons.wikimedia.org/wiki/File:November_8,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS5032_-_shadow_diagram_gen_202211%29.tiff): format image/tiff
- 46. [May 15-16, 2022 Total Lunar Eclipse- Shadow View (SVS4980 - shadow diagram gen 202205).tiff](https://commons.wikimedia.org/wiki/File:May_15-16,_2022_Total_Lunar_Eclipse-_Shadow_View_%28SVS4980_-_shadow_diagram_gen_202205%29.tiff): format image/tiff
- 47. [A diagram showing the lunar eclipses in the 21st century.jpg](https://commons.wikimedia.org/wiki/File:A_diagram_showing_the_lunar_eclipses_in_the_21st_century.jpg): data chart, no Earth
- 48. [Lunar Eclipses In The 21st Century.jpg](https://commons.wikimedia.org/wiki/File:Lunar_Eclipses_In_The_21st_Century.jpg): data chart, no Earth

### solar eclipse diagram

Accepted ranks: 2, 3, 4, 9, 12

- 1. [Annular Solar Eclipse Map of india 2019 December 26.svg](https://commons.wikimedia.org/wiki/File:Annular_Solar_Eclipse_Map_of_india_2019_December_26.svg): map or chart
- 5. [Total Solar Eclipse Graphics - Hindi.svg](https://commons.wikimedia.org/wiki/File:Total_Solar_Eclipse_Graphics_-_Hindi.svg): same drawing as rank 2 (Total Solar Eclipse Graphics En 01.svg)
- 6. [Morton solar eclipse 1869-Aug-07.jpg](https://commons.wikimedia.org/wiki/File:Morton_solar_eclipse_1869-Aug-07.jpg): no Earth in the picture (corona drawing)
- 7. [Solar eclipse time of year.png](https://commons.wikimedia.org/wiki/File:Solar_eclipse_time_of_year.png): data chart
- 8. [Total solar eclipse diagram.tif](https://commons.wikimedia.org/wiki/File:Total_solar_eclipse_diagram.tif): format image/tiff
- 10. [Total Solar Eclipse Graphical Representation Malayalam.svg](https://commons.wikimedia.org/wiki/File:Total_Solar_Eclipse_Graphical_Representation_Malayalam.svg): same drawing as rank 2 (Total Solar Eclipse Graphics En 01.svg)
- 11. [Annular Solar Eclipse Map of India 2019 December 29.png](https://commons.wikimedia.org/wiki/File:Annular_Solar_Eclipse_Map_of_India_2019_December_29.png): map or chart

### tides moon diagram

Accepted ranks: 1, 3, 7, 9, 14

- 2. [Moon-earth-lag-updated.gif](https://commons.wikimedia.org/wiki/File:Moon-earth-lag-updated.gif): format image/gif
- 4. [Low tide sun moon 270 degrees.png](https://commons.wikimedia.org/wiki/File:Low_tide_sun_moon_270_degrees.png): same drawing as rank 1 (High tide sun moon same side beginning.png)
- 5. [Low tide sun moon 90 degrees.png](https://commons.wikimedia.org/wiki/File:Low_tide_sun_moon_90_degrees.png): same drawing as rank 1 (High tide sun moon same side beginning.png)
- 6. [High tide sun moon opposite side.png](https://commons.wikimedia.org/wiki/File:High_tide_sun_moon_opposite_side.png): same drawing as rank 1 (High tide sun moon same side beginning.png)
- 8. [High tide sun moon same side end.png](https://commons.wikimedia.org/wiki/File:High_tide_sun_moon_same_side_end.png): same drawing as rank 1 (High tide sun moon same side beginning.png)
- 10. [Tides timing of amplitude animation.gif](https://commons.wikimedia.org/wiki/File:Tides_timing_of_amplitude_animation.gif): format image/gif
- 11. [High-and-low-tides.gif](https://commons.wikimedia.org/wiki/File:High-and-low-tides.gif): format image/gif
- 12. [Lunar-and-solar-tides.gif](https://commons.wikimedia.org/wiki/File:Lunar-and-solar-tides.gif): format image/gif
- 13. [Simple explanation of tide.png](https://commons.wikimedia.org/wiki/File:Simple_explanation_of_tide.png): second body is marked S, not identified as the Moon

### moon orbit diagram

Accepted ranks: 4, 5, 6, 8, 9

- 1. [Orbit of Pluto's moon P4-cs.jpg](https://commons.wikimedia.org/wiki/File:Orbit_of_Pluto%27s_moon_P4-cs.jpg): Pluto, not Earth and Moon
- 2. [174567 Varda's moon Ilmarë's orbit diagram.jpg](https://commons.wikimedia.org/wiki/File:174567_Varda%27s_moon_Ilmar%C3%AB%27s_orbit_diagram.jpg): Varda, not Earth and Moon
- 3. [Orbit of Pluto's moon P4.jpg](https://commons.wikimedia.org/wiki/File:Orbit_of_Pluto%27s_moon_P4.jpg): Pluto, not Earth and Moon
- 7. [Moon-Earth distance, Moon phases.gif](https://commons.wikimedia.org/wiki/File:Moon-Earth_distance,_Moon_phases.gif): format image/gif

### earth moon system diagram

Accepted ranks: 2, 3, 4, 10, 11

- 1. [Moons of solar system v7.jpg](https://commons.wikimedia.org/wiki/File:Moons_of_solar_system_v7.jpg): size table of many moons, not an Earth-Moon view
- 5. [Earth-Moon-da.png](https://commons.wikimedia.org/wiki/File:Earth-Moon-da.png): same drawing as rank 4 (Earth-Moon-RU.png)
- 6. [Earth-Moon-PT.PNG](https://commons.wikimedia.org/wiki/File:Earth-Moon-PT.PNG): same drawing as rank 4 (Earth-Moon-RU.png)
- 7. [Earth-Moon-zh-Hant.PNG](https://commons.wikimedia.org/wiki/File:Earth-Moon-zh-Hant.PNG): same drawing as rank 4 (Earth-Moon-RU.png)
- 8. [Moons of solar system numbered.svg](https://commons.wikimedia.org/wiki/File:Moons_of_solar_system_numbered.svg): size table of many moons, not an Earth-Moon view
- 9. [Earth-Moon vectorized.svg](https://commons.wikimedia.org/wiki/File:Earth-Moon_vectorized.svg): Wikimedia could not render the file (HTTP 500)

### seasons earth sun diagram

Accepted ranks: 1, 4, 6, 8

- 2. [Sun-declination.png](https://commons.wikimedia.org/wiki/File:Sun-declination.png): path of the Sun in the sky, not Sun and Earth as discs (judged from title and description; image not opened because the server was limiting downloads)
- 3. [Seasons es.svg](https://commons.wikimedia.org/wiki/File:Seasons_es.svg): same drawing as rank 1 (Seasons ml.svg)
- 5. [Ancient Roman time keeping sun path hora.png](https://commons.wikimedia.org/wiki/File:Ancient_Roman_time_keeping_sun_path_hora.png): path of the Sun in the sky, not Sun and Earth as discs (judged from title and description; image not opened because the server was limiting downloads)
- 7. [Sun-declination.jpg](https://commons.wikimedia.org/wiki/File:Sun-declination.jpg): same drawing as rank 2 (Sun-declination.png)

### earth orbit sun diagram

Accepted ranks: 3, 4, 5, 22

- 1. [Sun-synchronous Polar Orbit Diagram.png](https://commons.wikimedia.org/wiki/File:Sun-synchronous_Polar_Orbit_Diagram.png): no Sun in the picture
- 2. [Orbit Globe Diagram.png](https://commons.wikimedia.org/wiki/File:Orbit_Globe_Diagram.png): no Sun in the picture
- 6. [Motion of Earth & Sun Around the Milky Way 06Jul2022.jpg](https://commons.wikimedia.org/wiki/File:Motion_of_Earth_%26_Sun_Around_the_Milky_Way_06Jul2022.jpg): same drawing as rank 4 (Motion of Sun, Earth and Moon around the Milky Way.jpg)
- 7. [Sun earth moon.png](https://commons.wikimedia.org/wiki/File:Sun_earth_moon.png): narrower than 400 px
- 8. [Gift certificate for an orbit around the sun.svg](https://commons.wikimedia.org/wiki/File:Gift_certificate_for_an_orbit_around_the_sun.svg): gift certificate, not a diagram (judged from title and description; image not opened because the server was limiting downloads)
- 9. [Sun to Earth-zh-hk.jpg](https://commons.wikimedia.org/wiki/File:Sun_to_Earth-zh-hk.jpg): Sun cut off by the picture edge, no outline to fit
- 10. [Sun to Earth-zh-hans.jpg](https://commons.wikimedia.org/wiki/File:Sun_to_Earth-zh-hans.jpg): same drawing as rank 9 (Sun to Earth-zh-hk.jpg)
- 11. [Orbit Diagram for the Main-belt Asteroid 6478 Gault on 2019-01-01.jpg](https://commons.wikimedia.org/wiki/File:Orbit_Diagram_for_the_Main-belt_Asteroid_6478_Gault_on_2019-01-01.jpg): asteroid orbit plot (judged from title and description; image not opened because the server was limiting downloads)
- 12. [JPL Orbit Diagram of 2019 MO -2019-06-22 hh21 mm30 UTC.jpg](https://commons.wikimedia.org/wiki/File:JPL_Orbit_Diagram_of_2019_MO_-2019-06-22_hh21_mm30_UTC.jpg): asteroid orbit plot (judged from title and description; image not opened because the server was limiting downloads)
- 13. [Motion of Earth & Sun Around the Milky Way 07Jul2022 credits & captions - moon 5 deg incl to ecliptic 9.jpg](https://commons.wikimedia.org/wiki/File:Motion_of_Earth_%26_Sun_Around_the_Milky_Way_07Jul2022_credits_%26_captions_-_moon_5_deg_incl_to_ecliptic_9.jpg): same drawing as rank 4 (Motion of Sun, Earth and Moon around the Milky Way.jpg)
- 14. [Sun to Earth ru.jpg](https://commons.wikimedia.org/wiki/File:Sun_to_Earth_ru.jpg): same drawing as rank 9 (Sun to Earth-zh-hk.jpg)
- 15. [SunSynchronousOrbit-L4 5.png](https://commons.wikimedia.org/wiki/File:SunSynchronousOrbit-L4_5.png): no Sun in the picture
- 16. [EarthsOrbit en.svg](https://commons.wikimedia.org/wiki/File:EarthsOrbit_en.svg): Sun drawn as a dot under 2 px radius
- 17. [Space sustainability urgency in earth orbits white.png](https://commons.wikimedia.org/wiki/File:Space_sustainability_urgency_in_earth_orbits_white.png): satellites around the Earth, no Sun (judged from title and description; image not opened because the server was limiting downloads)
- 18. [Space sustainability urgency in earth orbits black.png](https://commons.wikimedia.org/wiki/File:Space_sustainability_urgency_in_earth_orbits_black.png): same drawing as rank 17, black version
- 19. [Annotated illustration of Motion of Earth & Sun Around the Milky Way 07Jul2022 no credits or captions - inclination of moon's orbit is ~5 degrees relative to ecliptic plane.jpg](https://commons.wikimedia.org/wiki/File:Annotated_illustration_of_Motion_of_Earth_%26_Sun_Around_the_Milky_Way_07Jul2022_no_credits_or_captions_-_inclination_of_moon%27s_orbit_is_~5_degrees_relative_to_ecliptic_plane.jpg): same drawing as rank 4 (Motion of Sun, Earth and Moon around the Milky Way.jpg)
- 20. [Orbit Globe (Landsat).png](https://commons.wikimedia.org/wiki/File:Orbit_Globe_%28Landsat%29.png): same drawing as rank 2 (Orbit Globe Diagram.png)
- 21. [EarthMoonOrbitsAroundSun.svg](https://commons.wikimedia.org/wiki/File:EarthMoonOrbitsAroundSun.svg): no Sun disc

### sun earth eclipse diagram

Accepted ranks: 2, 4, 5, 7

- 1. [Solar eclipse diagram Tamil.svg](https://commons.wikimedia.org/wiki/File:Solar_eclipse_diagram_Tamil.svg): already used under "solar eclipse diagram"
- 3. [Esquema.eclipse.lunar.png](https://commons.wikimedia.org/wiki/File:Esquema.eclipse.lunar.png): Sun is only an arc at the picture edge, not a circle
- 6. [Types of solar eclipse ESA521436.png](https://commons.wikimedia.org/wiki/File:Types_of_solar_eclipse_ESA521436.png): no Earth in the picture
