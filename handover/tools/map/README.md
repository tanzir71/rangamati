# How the map was made

You do not need to run this. The result is in `public/world`. Run it only to change the map.

```
pip install numpy opencv-python scikit-image rasterio
python fetch.py      # OpenStreetMap and height tiles, about 210 MB, into raw/
python gsw.py        # water and land cover
python osmparse.py   # roads and places out of the OpenStreetMap files
python bake1.py      # three water levels, heights, ground types
python bake2.py      # roads, places, moorings, old river beds
python bake3.py      # writes public/world and measures every trip
```

Run them from this folder, in this order. `places.py` holds the 46 places and which positions are estimates. `grid.py` holds the scale. Keep `raw/`, `*.npz` and `*.pkl` out of git.
