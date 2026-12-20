const VERSION="rangamati-4777774a9071e6",FILES=["assets/anek-bangla-700-CggJZ4F0.woff2","assets/index-CGC8hSir.css","assets/index-g4ROmP-A.js","assets/jersey10-DrL73VYW.woff2","assets/jersey15-C8Nlw5JP.woff2","audio/birds.mp3","audio/fire.mp3","audio/forest.mp3","audio/rain.mp3","audio/thunder.mp3","audio/town.mp3","audio/water.mp3","audio/waves.mp3","img/bg_title.jpg","img/big_campfire.png","img/big_cng.png","img/big_elephant.png","img/big_engine_nouka.png","img/big_speedboat.png","img/big_tent.png","img/big_tour_boat.png","img/chart.png","img/chart_small.png","img/dither.png","img/face_driver.png","img/face_driver_woman.png","img/face_hill_man.png","img/face_hill_woman.png","img/face_net_man.png","img/face_student.png","img/face_tourist.png","img/face_tourist_2.png","img/i_campfire.png","img/i_cargo_crate.png","img/i_elephant.png","img/i_fuel_pump.png","img/i_jar_stall.png","img/i_pickup_firewood.png","img/i_pickup_fish.png","img/i_pickup_food.png","img/i_pickup_fuel.png","img/i_pickup_repair.png","img/i_pickup_water.png","img/i_tent.png","img/mini_cafe.png","img/mini_camp.png","img/mini_drift.png","img/mini_dusk.png","img/mini_elephant.png","img/mini_falls.png","img/mini_far.png","img/mini_fuel.png","img/mini_lake.png","img/mini_low.png","img/mini_market.png","img/mini_net.png","img/mini_road.png","img/mini_storm.png","img/pc_bridge.png","img/pc_cafe.png","img/pc_camp.png","img/pc_dusk.png","img/pc_fall.png","img/pc_far.png","img/pc_low.png","img/pc_market.png","img/pc_net.png","img/pc_road.png","img/pc_storm.png","img/pc_title.png","img/pcs_fall.png","img/person_driver.png","img/person_driver_woman.png","img/v_campfire.png","img/v_cng.png","img/v_dingi.png","img/v_engine_nouka.png","img/v_hill_jeep.png","img/v_kayak.png","img/v_lamp_boat.png","img/v_speedboat.png","img/v_tent.png","img/v_tour_boat.png","index.html","models/boats/dingi.glb","models/boats/engine_nouka.glb","models/boats/haor_houseboat.glb","models/boats/kayak.glb","models/boats/lamp_boat.glb","models/boats/passenger_launch.glb","models/boats/sampan.glb","models/boats/speedboat.glb","models/boats/tour_boat.glb","models/camp/campfire.glb","models/camp/tent.glb","models/camp/tent_blue.glb","models/forest/bamboo_clump.glb","models/forest/bamboo_young.glb","models/forest/garjan_tree.glb","models/forest/garjan_young.glb","models/forest/hill_scrub.glb","models/forest/jum_hut.glb","models/forest/pineapple_rows.glb","models/forest/shore_rocks.glb","models/hazards/bamboo_stakes.glb","models/hazards/bamboo_timber_raft.glb","models/hazards/drift_log.glb","models/hazards/drowned_stumps.glb","models/hazards/hyacinth_mat.glb","models/hazards/katha_brush_pile.glb","models/hazards/mud_slip.glb","models/hazards/net_floats.glb","models/manifest.json","models/people/driver.glb","models/people/driver_woman.glb","models/people/hill_man.glb","models/people/hill_woman.glb","models/people/net_man.glb","models/people/student.glb","models/people/tourist.glb","models/people/tourist_2.glb","models/pickups/cargo_crate.glb","models/pickups/pickup_coconut.glb","models/pickups/pickup_firewood.glb","models/pickups/pickup_fish.glb","models/pickups/pickup_food.glb","models/pickups/pickup_fuel.glb","models/pickups/pickup_repair.glb","models/pickups/pickup_water.glb","models/places/waterfall.glb","models/places/waterfall_small.glb","models/road/bend_sign.glb","models/road/guard_posts.glb","models/road/milestone.glb","models/shore/banana_clump.glb","models/shore/bazar_stalls.glb","models/shore/coconut_palm.glb","models/shore/dam_block.glb","models/shore/fuel_barge.glb","models/shore/fuel_pump.glb","models/shore/ghat_steps.glb","models/shore/godown_warehouse.glb","models/shore/hanging_span.glb","models/shore/hanging_tower.glb","models/shore/house_thatch.glb","models/shore/house_tin.glb","models/shore/jar_stall.glb","models/shore/kash_reeds.glb","models/shore/lake_cafe.glb","models/shore/lake_cottage.glb","models/shore/mango_tree.glb","models/shore/paddy_plot.glb","models/shore/rain_tree.glb","models/shore/road_bridge.glb","models/shore/stilt_house.glb","models/shore/terminal_pontoon.glb","models/shore/tube_well.glb","models/shore/vihara_spire.glb","models/vehicles/cng.glb","models/vehicles/hill_bus.glb","models/vehicles/hill_jeep.glb","models/wildlife/elephant.glb","models/wildlife/elephant_calf.glb","models/wildlife/spotted_deer.glb","world/ground.png","world/places.json","world/roads.json","world/water.png"];
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION)
      for (let i = 0; i < FILES.length; i += 12)
        await cache.addAll(
          FILES.slice(i, i + 12).map(
            (f) => new Request(new URL(f, self.registration.scope), { cache: 'reload' }),
          ),
        )
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith('rangamati-') && k !== VERSION) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  event.respondWith(
    (async () => {
      const c = await caches.open(VERSION)
      if (req.mode === 'navigate') {
        try {
          const res = await fetch(req)
          if (res.ok) return res
        } catch {}
        return c.match(new URL('index.html', self.registration.scope), { ignoreVary: true })
      }
      return (await c.match(req, { ignoreSearch: true, ignoreVary: true })) || fetch(req)
    })(),
  )
})
