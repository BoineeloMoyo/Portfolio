/* Single source of truth for every project card on the site.
   To add a project: copy one block, change the fields, drop the image in /assets.
   - category: "geospatial" | "data-science" | "cartography"
   - href:     external URL, or a path relative to the site root for an internal case study
   - dest:     where the link goes (shown on the card)
   - featured: true to show it on the home page */
window.PORTFOLIO = {
  categories: [
    { id: "geospatial", label: "Geospatial" },
    { id: "data-science", label: "Data Science" },
    { id: "cartography", label: "Cartography" }
  ],

  projects: [
    {
      id: "gaborone-climate",
      title: "Urbanisation and Gaborone’s local climate",
      summary:
        "Spatio-temporal assessment of land use and land cover change and its impact on land surface temperature in Gaborone.",
      category: "geospatial",
      place: "Gaborone, Botswana",
      coords: "24.6°S 25.9°E",
      tools: ["JavaScript", "Python", "Google Earth Engine"],
      img: "assets/lulc.webp",
      href: "https://storymaps.com/stories/8f482da3617043c7ba24aa54ee844b42",
      dest: "StoryMap",
      featured: true
    },
    {
      id: "hailstorm",
      title: "Impacts of hailstorms on agriculture",
      summary: "Assessing and monitoring the impact of a hailstorm on crops in Assiniboia, Canada.",
      category: "geospatial",
      place: "Assiniboia, Canada",
      coords: "49.6°N 106.0°W",
      tools: ["Python", "Google Earth Engine", "matplotlib"],
      img: "assets/hailstorm.webp",
      href: "https://storymaps.com/stories/35aa56593a754a77899364fe622da5f4",
      dest: "StoryMap"
    },
    {
      id: "green-spaces",
      title: "Green free spaces in Kirchheim unter Teck",
      summary: "Quantifying green spaces as a measure of the happiness index in a suburban municipality near Stuttgart.",
      category: "geospatial",
      place: "Kirchheim unter Teck, Germany",
      coords: "48.6°N 9.5°E",
      tools: ["ArcGIS Pro", "QGIS", "Python"],
      img: "assets/greens.webp",
      href: "pages/green_spaces.html",
      dest: "Case study",
      featured: true
    },
    {
      id: "soil-erosion",
      title: "Modelling soil erosion with the USLE",
      summary:
        "Implementing the Universal Soil Loss Equation to model soil loss through erosion in the Cibodas Biosphere Reserve, West Java.",
      category: "geospatial",
      place: "West Java, Indonesia",
      coords: "6.8°S 107.0°E",
      tools: ["ArcGIS Pro", "arcpy", "QGIS"],
      img: "assets/soils.webp",
      href: "pages/soil_prj.html",
      dest: "Case study",
      featured: true
    },
    {
      id: "monitoring-app",
      title: "Interactive LULC and LST monitoring app",
      summary:
        "A web application that monitors Gaborone’s land use and land cover dynamics and their impact on land surface temperature.",
      category: "geospatial",
      place: "Gaborone, Botswana",
      coords: "24.6°S 25.9°E",
      tools: ["JavaScript", "Google Earth Engine"],
      img: "assets/app.webp",
      href: "https://boineelo-moyo.users.earthengine.app/view/gaboronelulclstanalysis",
      dest: "Live app",
      featured: true
    },
    {
      id: "london-crime",
      title: "Annual trends of violent crime in London",
      summary: "An animated choropleth of violent crime by London borough.",
      category: "data-science",
      place: "London, United Kingdom",
      coords: "51.5°N 0.1°W",
      tools: ["Python", "matplotlib", "geopandas"],
      img: "assets/crime.gif",
      href: "https://github.com/BoineeloMoyo/30DayMapChallenge_2023/blob/main/Challenge_Material/Day-13_Choropleth/violence_gif.ipynb",
      dest: "Notebook"
    },
    {
      id: "botswana-bivariate",
      title: "Botswana average temperature and precipitation, 1981–2010",
      summary: "A 3D bivariate map of three decades of temperature and rainfall.",
      category: "data-science",
      place: "Botswana",
      coords: "22.3°S 24.7°E",
      tools: ["R", "rayshader", "elevatr", "cowplot"],
      img: "assets/botswana-bivariate-3d.webp",
      href: "https://github.com/BoineeloMoyo/Rayshader_Projects/blob/main/PROJECTS/bw_3D_rainfall_temp.R",
      dest: "Source code"
    },
    {
      id: "climate-dashboard",
      title: "Botswana climate metrics dashboard",
      summary: "A dashboard bringing Botswana’s climate metrics together in one place.",
      category: "data-science",
      place: "Botswana",
      coords: "22.3°S 24.7°E",
      tools: ["R", "JavaScript", "Quarto", "HTML"],
      img: "assets/dash.webp",
      href: "https://quartodashboard-flax.vercel.app/",
      dest: "Live dashboard"
    },
    {
      id: "data-viz",
      title: "Data Viz: ten unusual charts",
      summary:
        "A gallery of interactive, unconventional chart forms, each with a short note on what it focuses on and how it encodes the data. First up: Gaborone’s land cover as a waffle chart.",
      category: "data-science",
      place: "Gaborone, Botswana",
      coords: "24.6°S 25.9°E",
      tools: ["Python", "Altair", "Vega-Lite", "Plotly", "D3"],
      img: "assets/data-viz.webp",
      href: "pages/data_viz.html",
      dest: "Gallery",
      featured: true
    },
    {
      id: "niedersachsen-canopy",
      title: "3D tree canopy map of Niedersachsen",
      summary: "Forest height across Lower Saxony, rendered in three dimensions.",
      category: "cartography",
      place: "Niedersachsen, Germany",
      coords: "52.6°N 9.8°E",
      tools: ["R", "rayshader", "terra"],
      img: "assets/3dmap.webp",
      href: "https://github.com/BoineeloMoyo/Rayshader_Projects/tree/main",
      dest: "GitHub"
    },
    {
      id: "lesotho-lulc",
      title: "3D land cover map of Lesotho",
      summary: "Land use and land cover draped over Lesotho’s terrain.",
      category: "cartography",
      place: "Lesotho",
      coords: "29.6°S 28.2°E",
      tools: ["R", "elevatr", "rayshader", "sf"],
      img: "assets/lesotho.webp",
      href: "https://github.com/BoineeloMoyo/Rayshader_Projects/tree/main/PROJECTS/Lesotho_LULC",
      dest: "GitHub"
    },
    {
      id: "30-day-map-challenge",
      title: "30 Day Map Challenge 2023",
      summary: "My 2023 30DayMapChallenge collection, highlighting cartographic techniques and design.",
      category: "cartography",
      place: "Worldwide",
      coords: "",
      tools: ["Python", "JavaScript", "Google Earth Engine", "QGIS", "ArcGIS Pro", "Blender"],
      img: "assets/mapping.webp",
      href: "https://github.com/BoineeloMoyo/30DayMapChallenge_2023",
      dest: "GitHub",
      featured: true
    }
  ],

  publications: [
    {
      year: "2024",
      venue: "Springer Nature · Remote Sensing in Earth Systems Sciences",
      title:
        "Cloud-Computing Trend Analysis of Urbanization Impacts on Land Surface Temperature and Electricity Demand in Gaborone, Botswana",
      href: "https://doi.org/10.1007/s41976-024-00171-7"
    },
    {
      year: "2024",
      venue: "Elsevier · Geomatica",
      title: "Spatial scale drives pedodiversity-elevation relationship in Botswana",
      href: "https://doi.org/10.1016/j.geomat.2024.100037"
    },
    {
      year: "2023",
      venue: "MDPI · Remote Sensing",
      title:
        "Risk Assessment of Rising Temperatures Using Landsat 4–9 LST Time Series and Meta® Population Dataset: An Application in Aosta Valley, NW Italy",
      href: "https://www.mdpi.com/2072-4292/15/9/2348"
    },
    {
      year: "2023",
      venue: "UNFCCC · Climate Change poster session",
      title:
        "Integrating Cloud Computing and Machine Learning in understanding the effects of Urbanization on Climate Change and Socio-Economic Development: A Case of Gaborone, Botswana",
      href: "https://unfccc.int/event/gst-td-poster-session"
    }
  ]
};
