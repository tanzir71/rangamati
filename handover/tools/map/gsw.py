import rasterio,numpy as np,os
os.makedirs('raw',exist_ok=True)
from rasterio.windows import from_bounds

for k in ['occurrence','seasonality']:
    u=f'/vsicurl/https://storage.googleapis.com/global-surface-water/downloads2021/{k}/{k}_90E_30Nv1_4_2021.tif'
    with rasterio.open(u) as s:
        w=from_bounds(91.95,22.38,92.50,23.03,s.transform); a=s.read(1,window=w); np.save(f'raw/{k}.npy',a); print(k,a.shape,s.window_transform(w),np.percentile(a[a>0],[5,50,95]) if k=='occurrence' else np.unique(a)[:14])
# ESA WorldCover for ground type
u='/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N21E090_Map.tif'
with rasterio.open(u) as s:
    w=from_bounds(91.95,22.38,92.50,23.03,s.transform); a=s.read(1,window=w,out_shape=(2600,2200)); np.save('raw/cover.npy',a); print('cover',a.shape,np.unique(a,return_counts=True))
