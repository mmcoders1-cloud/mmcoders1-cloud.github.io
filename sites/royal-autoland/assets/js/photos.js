/* ==========================================================================
   Royal AutoLand — real photography
   Source: Wikimedia Commons (free licenses). Each entry keeps its file page
   for attribution. Photos are loaded from the Wikimedia thumbnail CDN and
   every <img> falls back to the local vector artwork if the network fails.
   ========================================================================== */
(function () {
  "use strict";

  var C = "https://commons.wikimedia.org/wiki/File:";

  window.RAL_PHOTOS = {
    hero: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg/1600px-Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg",
      alt: "مرسدس بنز S-Class در نمایشگاه خودرو",
      credit: C + "Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg"
    },

    cars: {
      "mercedes-s500": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg/1280px-Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/MERCEDES-BENZ_S-CLASS_%28W223%29_China_%2824%29.jpg/1280px-MERCEDES-BENZ_S-CLASS_%28W223%29_China_%2824%29.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/MERCEDES-BENZ_S-CLASS_%28W223%29_China_%2828%29.jpg/1280px-MERCEDES-BENZ_S-CLASS_%28W223%29_China_%2828%29.jpg"
        ],
        credit: C + "Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg"
      },
      "bmw-m4": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/BMW_M4_%28G82%29_Competition_1X7A0305.jpg/1280px-BMW_M4_%28G82%29_Competition_1X7A0305.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/BMW_M4_%28G82%29_Competition_1X7A6103.jpg/1280px-BMW_M4_%28G82%29_Competition_1X7A6103.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/2024_BMW_M4_%28G82%29_Competition_DSC_7856.jpg/1280px-2024_BMW_M4_%28G82%29_Competition_DSC_7856.jpg"
        ],
        credit: C + "BMW_M4_(G82)_Competition_1X7A0305.jpg"
      },
      "porsche-911": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/2019_Porsche_911_%28992%29_Carrera_4S_with_TXR_modifications.jpg/1280px-2019_Porsche_911_%28992%29_Carrera_4S_with_TXR_modifications.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Porsche_992%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS9990%29.jpg/1280px-Porsche_992%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS9990%29.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Porsche_992_Cabrio%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS9993%29.jpg/1280px-Porsche_992_Cabrio%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS9993%29.jpg"
        ],
        credit: C + "2019_Porsche_911_(992)_Carrera_4S_with_TXR_modifications.jpg"
      },
      "range-rover": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Land_Rover_Range_Rover_Autobiography_L_L460_Santorini_Black_%284%29.jpg/1280px-Land_Rover_Range_Rover_Autobiography_L_L460_Santorini_Black_%284%29.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Land_Rover_Range_Rover_Autobiography_L_L460_Fuji_White_%283%29.jpg/1280px-Land_Rover_Range_Rover_Autobiography_L_L460_Fuji_White_%283%29.jpg"
        ],
        credit: C + "Land_Rover_Range_Rover_Autobiography_L_L460_Santorini_Black_(4).jpg"
      },
      "audi-etron-gt": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Audi_RS_e-tron_GT_1X7A1874.jpg/1280px-Audi_RS_e-tron_GT_1X7A1874.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Audi_RS_e-tron_GT_1X7A1875.jpg/1280px-Audi_RS_e-tron_GT_1X7A1875.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Audi_RS_e-tron_GT_IMG_0703.jpg/1280px-Audi_RS_e-tron_GT_IMG_0703.jpg"
        ],
        credit: C + "Audi_RS_e-tron_GT_1X7A1874.jpg"
      },
      "lexus-lx600": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/LEXUS_LX_600_ULTRA_LUXURY_%28J310%29.jpg/1280px-LEXUS_LX_600_ULTRA_LUXURY_%28J310%29.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/LEXUS_LX_600_F-SPORT_%28J310%29_China.jpg/1280px-LEXUS_LX_600_F-SPORT_%28J310%29_China.jpg"
        ],
        credit: C + "LEXUS_LX_600_ULTRA_LUXURY_(J310).jpg"
      },
      "bentley-gt": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Bentley_Continental_GT%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS1036%29.jpg/1280px-Bentley_Continental_GT%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS1036%29.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Bentley_Continental_GT_%283rd_gen.%29_Azure_1X7A6807.jpg/1280px-Bentley_Continental_GT_%283rd_gen.%29_Azure_1X7A6807.jpg"
        ],
        credit: C + "Bentley_Continental_GT,_GIMS_2019,_Le_Grand-Saconnex_(GIMS1036).jpg"
      },
      "amg-g63": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/2018_Mercedes-AMG_G63_Edition_1_V8_Automatic.jpg/1280px-2018_Mercedes-AMG_G63_Edition_1_V8_Automatic.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/2020_Mercedes_G63_AMG_4Matic_Auto_Urban.jpg/1280px-2020_Mercedes_G63_AMG_4Matic_Auto_Urban.jpg"
        ],
        credit: C + "2018_Mercedes-AMG_G63_Edition_1_V8_Automatic.jpg"
      },
      "maserati-levante": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Maserati_Levante_Trofeo_1X7A0371.jpg/1280px-Maserati_Levante_Trofeo_1X7A0371.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Maserati_Levante_Trofeo_1X7A7437.jpg/1280px-Maserati_Levante_Trofeo_1X7A7437.jpg"
        ],
        credit: C + "Maserati_Levante_Trofeo_1X7A0371.jpg"
      },
      "bmw-x7": {
        photos: [
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/BMW_G07_X7_M60i_1X7A7226.jpg/1280px-BMW_G07_X7_M60i_1X7A7226.jpg",
          "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/BMW_G07_X7_M60i_DSC_8564.jpg/1280px-BMW_G07_X7_M60i_DSC_8564.jpg"
        ],
        credit: C + "BMW_G07_X7_M60i_1X7A7226.jpg"
      }
    },

    courses: {
      "c-tuning": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/2019_Porsche_911_%28992%29_Carrera_4S_with_TXR_modifications.jpg/1280px-2019_Porsche_911_%28992%29_Carrera_4S_with_TXR_modifications.jpg",
      "c-care": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg/1280px-Mercedes-Benz_W223_IAA_2021_1X7A0206.jpg",
      "c-diag": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Audi_RS_e-tron_GT_1X7A1874.jpg/1280px-Audi_RS_e-tron_GT_1X7A1874.jpg",
      "c-detail": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Land_Rover_Range_Rover_Autobiography_L_L460_Santorini_Black_%284%29.jpg/1280px-Land_Rover_Range_Rover_Autobiography_L_L460_Santorini_Black_%284%29.jpg",
      "c-drive": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/BMW_M4_%28G82%29_Competition_1X7A6103.jpg/1280px-BMW_M4_%28G82%29_Competition_1X7A6103.jpg",
      "c-deal": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Bentley_Continental_GT%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS1036%29.jpg/1280px-Bentley_Continental_GT%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS1036%29.jpg"
    },

    products: {
      "p-turbo": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Turbocharger_3.jpg/1280px-Turbocharger_3.jpg",
      "p-brake": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Disc_brake_car.jpg/1280px-Disc_brake_car.jpg",
      "p-wheel": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Red_Volvo_S40_car_alloy_wheel.jpg/1280px-Red_Volvo_S40_car_alloy_wheel.jpg",
      "p-oil": "https://upload.wikimedia.org/wikipedia/commons/3/3a/Motor_oil_bottles_variousbrands.jpg",
      "p-light": "https://upload.wikimedia.org/wikipedia/commons/1/17/Light-emitting_diode_%28LED%29_Lexus_hybrid_headlights.jpg",
      "p-filter": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/2014_Filtr_powietrza_DEMCiflex.jpg/1280px-2014_Filtr_powietrza_DEMCiflex.jpg",
      "p-battery": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Car_battery.jpg/1280px-Car_battery.jpg",
      "p-audio": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Harman_Kardon_Car_Audio_Speaker_%28cropped%29.jpg/1280px-Harman_Kardon_Car_Audio_Speaker_%28cropped%29.jpg",
      "p-tpms": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Tire_pressure_sensor_in_tire.jpg/1280px-Tire_pressure_sensor_in_tire.jpg",
      "p-pedal": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Accelerator_pedal_EDC.JPG/1280px-Accelerator_pedal_EDC.JPG",
      "p-ceramic": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Land_Rover_Range_Rover_Autobiography_L_L460_Santorini_Black_%284%29.jpg/1280px-Land_Rover_Range_Rover_Autobiography_L_L460_Santorini_Black_%284%29.jpg"
    }
  };

  /* Wikimedia only serves a fixed set of thumbnail widths; the 1280px URL
     returned by the API is the widest stable one we use everywhere. */
  window.RAL_PHOTO_THUMB = function (url) {
    return url || "";
  };
})();
