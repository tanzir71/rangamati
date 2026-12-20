"""The one grid everything shares. 1 game metre = 5 real metres, 1 cell = 5 game metres = 25 real metres. Origin is the north-west corner, +x east, +z south."""
import math, numpy as np
S=5.0; CELL=5.0; W=1536; H=2304; LON0=92.025; LAT0=22.998
KX=111320*math.cos(math.radians(22.738))/S; KZ=110750/S
def g(lon,lat): return ((lon-LON0)*KX,(LAT0-lat)*KZ)
def ll(x,z): return (LON0+x/KX,LAT0-z/KZ)
LEVELS=dict(full=10,mid=50,low=84)   # share of months under water, 1984 to 2021: a cell is wet at this lake level when it was wet at least this often
