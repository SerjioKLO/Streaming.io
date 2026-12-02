// Migracion Oracle -> MongoDB: 50 contenidos como documentos autocontenidos (embedding de generos, reparto, idiomas y temporadas).
// Ejecutar con: mongosh seed_contenidos.js   (borra y recrea la coleccion 'contenidos')
use('streaming_platform');
db.contenidos.drop();
const docs = [
 {
  "id_oracle": 1,
  "titulo": "Contenido Genial 1",
  "tipo": "serie",
  "anio_lanzamiento": 1991,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 1, trata de muchas aventuras y dramas.",
  "generos": [
   "Comedia"
  ],
  "productora": "Universal Pictures",
  "disponible": true,
  "duracion_min": 91,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 1",
    "rol": "Productor",
    "personaje": "Personaje 50"
   },
   {
    "persona": "Persona 1",
    "rol": "Compositor",
    "personaje": "Personaje 100"
   }
  ],
  "idiomas": {
   "audio": [
    "Japonés"
   ],
   "subtitulos": [
    "Japonés"
   ]
  },
  "temporadas": [
   {
    "temporada": 2,
    "anio": 2021,
    "episodios": [
     {
      "num": 1,
      "titulo": "Episodio 1",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 2,
  "titulo": "Contenido Genial 2",
  "tipo": "documental",
  "anio_lanzamiento": 1992,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 2, trata de muchas aventuras y dramas.",
  "generos": [
   "Drama",
   "Terror"
  ],
  "productora": "Paramount",
  "disponible": true,
  "duracion_min": 92,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 2",
    "rol": "Director",
    "personaje": "Personaje 1"
   },
   {
    "persona": "Persona 2",
    "rol": "Guionista",
    "personaje": "Personaje 51"
   }
  ],
  "idiomas": {
   "audio": [
    "Francés"
   ],
   "subtitulos": [
    "Francés"
   ]
  }
 },
 {
  "id_oracle": 3,
  "titulo": "Contenido Genial 3",
  "tipo": "cortometraje",
  "anio_lanzamiento": 1993,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 3, trata de muchas aventuras y dramas.",
  "generos": [
   "Terror"
  ],
  "productora": "20th Century Fox",
  "disponible": true,
  "duracion_min": 93,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 3",
    "rol": "Productor",
    "personaje": "Personaje 2"
   },
   {
    "persona": "Persona 3",
    "rol": "Compositor",
    "personaje": "Personaje 52"
   }
  ],
  "idiomas": {
   "audio": [
    "Alemán"
   ],
   "subtitulos": [
    "Alemán"
   ]
  }
 },
 {
  "id_oracle": 4,
  "titulo": "Contenido Genial 4",
  "tipo": "pelicula",
  "anio_lanzamiento": 1994,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 4, trata de muchas aventuras y dramas.",
  "generos": [
   "Ciencia Ficción",
   "Fantasía"
  ],
  "productora": "Sony Pictures",
  "disponible": true,
  "duracion_min": 94,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 4",
    "rol": "Guionista",
    "personaje": "Personaje 3"
   },
   {
    "persona": "Persona 4",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 53"
   }
  ],
  "idiomas": {
   "audio": [
    "Italiano"
   ],
   "subtitulos": [
    "Italiano"
   ]
  }
 },
 {
  "id_oracle": 5,
  "titulo": "Contenido Genial 5",
  "tipo": "serie",
  "anio_lanzamiento": 1995,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 5, trata de muchas aventuras y dramas.",
  "generos": [
   "Fantasía"
  ],
  "productora": "Walt Disney",
  "disponible": true,
  "duracion_min": 95,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 5",
    "rol": "Compositor",
    "personaje": "Personaje 4"
   },
   {
    "persona": "Persona 5",
    "rol": "Actor",
    "personaje": "Personaje 54"
   }
  ],
  "idiomas": {
   "audio": [
    "Portugués"
   ],
   "subtitulos": [
    "Portugués"
   ]
  },
  "temporadas": [
   {
    "temporada": 1,
    "anio": 2015,
    "episodios": [
     {
      "num": 5,
      "titulo": "Episodio 5",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 6,
  "titulo": "Contenido Genial 6",
  "tipo": "documental",
  "anio_lanzamiento": 1996,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 6, trata de muchas aventuras y dramas.",
  "generos": [
   "Romance",
   "Documental"
  ],
  "productora": "Netflix",
  "disponible": true,
  "duracion_min": 96,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 6",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 5"
   },
   {
    "persona": "Persona 6",
    "rol": "Director",
    "personaje": "Personaje 55"
   }
  ],
  "idiomas": {
   "audio": [
    "Japonés"
   ],
   "subtitulos": [
    "Japonés"
   ]
  }
 },
 {
  "id_oracle": 7,
  "titulo": "Contenido Genial 7",
  "tipo": "cortometraje",
  "anio_lanzamiento": 1997,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 7, trata de muchas aventuras y dramas.",
  "generos": [
   "Documental"
  ],
  "productora": "HBO",
  "disponible": true,
  "duracion_min": 97,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 7",
    "rol": "Actor",
    "personaje": "Personaje 6"
   },
   {
    "persona": "Persona 7",
    "rol": "Productor",
    "personaje": "Personaje 56"
   }
  ],
  "idiomas": {
   "audio": [
    "Coreano"
   ],
   "subtitulos": [
    "Coreano"
   ]
  }
 },
 {
  "id_oracle": 8,
  "titulo": "Contenido Genial 8",
  "tipo": "pelicula",
  "anio_lanzamiento": 1998,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 8, trata de muchas aventuras y dramas.",
  "generos": [
   "Animación",
   "Aventura"
  ],
  "productora": "Amazon Studios",
  "disponible": true,
  "duracion_min": 98,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 8",
    "rol": "Director",
    "personaje": "Personaje 7"
   },
   {
    "persona": "Persona 8",
    "rol": "Guionista",
    "personaje": "Personaje 57"
   }
  ],
  "idiomas": {
   "audio": [
    "Chino"
   ],
   "subtitulos": [
    "Chino"
   ]
  }
 },
 {
  "id_oracle": 9,
  "titulo": "Contenido Genial 9",
  "tipo": "serie",
  "anio_lanzamiento": 1999,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 9, trata de muchas aventuras y dramas.",
  "generos": [
   "Aventura"
  ],
  "productora": "Apple",
  "disponible": true,
  "duracion_min": 99,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 9",
    "rol": "Productor",
    "personaje": "Personaje 8"
   },
   {
    "persona": "Persona 9",
    "rol": "Compositor",
    "personaje": "Personaje 58"
   }
  ],
  "idiomas": {
   "audio": [
    "Ruso"
   ],
   "subtitulos": [
    "Ruso"
   ]
  },
  "temporadas": [
   {
    "temporada": 5,
    "anio": 2019,
    "episodios": [
     {
      "num": 9,
      "titulo": "Episodio 9",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 10,
  "titulo": "Contenido Genial 10",
  "tipo": "documental",
  "anio_lanzamiento": 2000,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 10, trata de muchas aventuras y dramas.",
  "generos": [
   "Misterio",
   "Crimen"
  ],
  "productora": "A24",
  "disponible": true,
  "duracion_min": 100,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 10",
    "rol": "Guionista",
    "personaje": "Personaje 9"
   },
   {
    "persona": "Persona 10",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 59"
   }
  ],
  "idiomas": {
   "audio": [
    "Español"
   ],
   "subtitulos": [
    "Español"
   ]
  }
 },
 {
  "id_oracle": 11,
  "titulo": "Contenido Genial 11",
  "tipo": "cortometraje",
  "anio_lanzamiento": 2001,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 11, trata de muchas aventuras y dramas.",
  "generos": [
   "Crimen"
  ],
  "productora": "Lionsgate",
  "disponible": true,
  "duracion_min": 101,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 11",
    "rol": "Compositor",
    "personaje": "Personaje 10"
   },
   {
    "persona": "Persona 11",
    "rol": "Actor",
    "personaje": "Personaje 60"
   }
  ],
  "idiomas": {
   "audio": [
    "Inglés"
   ],
   "subtitulos": [
    "Inglés"
   ]
  }
 },
 {
  "id_oracle": 12,
  "titulo": "Contenido Genial 12",
  "tipo": "pelicula",
  "anio_lanzamiento": 2002,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 12, trata de muchas aventuras y dramas.",
  "generos": [
   "Suspenso",
   "Musical"
  ],
  "productora": "MGM",
  "disponible": true,
  "duracion_min": 102,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 12",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 11"
   },
   {
    "persona": "Persona 12",
    "rol": "Director",
    "personaje": "Personaje 61"
   }
  ],
  "idiomas": {
   "audio": [
    "Francés"
   ],
   "subtitulos": [
    "Francés"
   ]
  }
 },
 {
  "id_oracle": 13,
  "titulo": "Contenido Genial 13",
  "tipo": "serie",
  "anio_lanzamiento": 2003,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 13, trata de muchas aventuras y dramas.",
  "generos": [
   "Musical"
  ],
  "productora": "Miramax",
  "disponible": true,
  "duracion_min": 103,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 13",
    "rol": "Actor",
    "personaje": "Personaje 12"
   },
   {
    "persona": "Persona 13",
    "rol": "Productor",
    "personaje": "Personaje 62"
   }
  ],
  "idiomas": {
   "audio": [
    "Alemán"
   ],
   "subtitulos": [
    "Alemán"
   ]
  },
  "temporadas": [
   {
    "temporada": 4,
    "anio": 2023,
    "episodios": [
     {
      "num": 3,
      "titulo": "Episodio 3",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 14,
  "titulo": "Contenido Genial 14",
  "tipo": "documental",
  "anio_lanzamiento": 2004,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 14, trata de muchas aventuras y dramas.",
  "generos": [
   "Familiar",
   "Deportes"
  ],
  "productora": "Studio Ghibli",
  "disponible": true,
  "duracion_min": 104,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 14",
    "rol": "Director",
    "personaje": "Personaje 13"
   },
   {
    "persona": "Persona 14",
    "rol": "Guionista",
    "personaje": "Personaje 63"
   }
  ],
  "idiomas": {
   "audio": [
    "Italiano"
   ],
   "subtitulos": [
    "Italiano"
   ]
  }
 },
 {
  "id_oracle": 15,
  "titulo": "Contenido Genial 15",
  "tipo": "cortometraje",
  "anio_lanzamiento": 2005,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 15, trata de muchas aventuras y dramas.",
  "generos": [
   "Deportes"
  ],
  "productora": "Warner Bros",
  "disponible": true,
  "duracion_min": 105,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 15",
    "rol": "Productor",
    "personaje": "Personaje 14"
   },
   {
    "persona": "Persona 15",
    "rol": "Compositor",
    "personaje": "Personaje 64"
   }
  ],
  "idiomas": {
   "audio": [
    "Portugués"
   ],
   "subtitulos": [
    "Portugués"
   ]
  }
 },
 {
  "id_oracle": 16,
  "titulo": "Contenido Genial 16",
  "tipo": "pelicula",
  "anio_lanzamiento": 2006,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 16, trata de muchas aventuras y dramas.",
  "generos": [
   "Historia",
   "Biografía"
  ],
  "productora": "Universal Pictures",
  "disponible": true,
  "duracion_min": 106,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 16",
    "rol": "Guionista",
    "personaje": "Personaje 15"
   },
   {
    "persona": "Persona 16",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 65"
   }
  ],
  "idiomas": {
   "audio": [
    "Inglés"
   ],
   "subtitulos": [
    "Inglés"
   ]
  }
 },
 {
  "id_oracle": 17,
  "titulo": "Contenido Genial 17",
  "tipo": "serie",
  "anio_lanzamiento": 2007,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 17, trata de muchas aventuras y dramas.",
  "generos": [
   "Biografía"
  ],
  "productora": "Paramount",
  "disponible": true,
  "duracion_min": 107,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 17",
    "rol": "Compositor",
    "personaje": "Personaje 16"
   },
   {
    "persona": "Persona 17",
    "rol": "Actor",
    "personaje": "Personaje 66"
   }
  ],
  "idiomas": {
   "audio": [
    "Francés"
   ],
   "subtitulos": [
    "Francés"
   ]
  },
  "temporadas": [
   {
    "temporada": 3,
    "anio": 2013,
    "episodios": [
     {
      "num": 7,
      "titulo": "Episodio 7",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 18,
  "titulo": "Contenido Genial 18",
  "tipo": "documental",
  "anio_lanzamiento": 2008,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 18, trata de muchas aventuras y dramas.",
  "generos": [
   "Guerra",
   "Western"
  ],
  "productora": "20th Century Fox",
  "disponible": true,
  "duracion_min": 108,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 18",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 17"
   },
   {
    "persona": "Persona 18",
    "rol": "Director",
    "personaje": "Personaje 67"
   }
  ],
  "idiomas": {
   "audio": [
    "Alemán"
   ],
   "subtitulos": [
    "Alemán"
   ]
  }
 },
 {
  "id_oracle": 19,
  "titulo": "Contenido Genial 19",
  "tipo": "cortometraje",
  "anio_lanzamiento": 2009,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 19, trata de muchas aventuras y dramas.",
  "generos": [
   "Western"
  ],
  "productora": "Sony Pictures",
  "disponible": true,
  "duracion_min": 109,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 19",
    "rol": "Actor",
    "personaje": "Personaje 18"
   },
   {
    "persona": "Persona 19",
    "rol": "Productor",
    "personaje": "Personaje 68"
   }
  ],
  "idiomas": {
   "audio": [
    "Italiano"
   ],
   "subtitulos": [
    "Italiano"
   ]
  }
 },
 {
  "id_oracle": 20,
  "titulo": "Contenido Genial 20",
  "tipo": "pelicula",
  "anio_lanzamiento": 2010,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 20, trata de muchas aventuras y dramas.",
  "generos": [
   "Acción",
   "Comedia"
  ],
  "productora": "Walt Disney",
  "disponible": true,
  "duracion_min": 110,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 20",
    "rol": "Director",
    "personaje": "Personaje 19"
   },
   {
    "persona": "Persona 20",
    "rol": "Guionista",
    "personaje": "Personaje 69"
   }
  ],
  "idiomas": {
   "audio": [
    "Portugués"
   ],
   "subtitulos": [
    "Portugués"
   ]
  }
 },
 {
  "id_oracle": 21,
  "titulo": "Contenido Genial 21",
  "tipo": "serie",
  "anio_lanzamiento": 2011,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 21, trata de muchas aventuras y dramas.",
  "generos": [
   "Comedia"
  ],
  "productora": "Netflix",
  "disponible": true,
  "duracion_min": 111,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 21",
    "rol": "Productor",
    "personaje": "Personaje 20"
   },
   {
    "persona": "Persona 21",
    "rol": "Compositor",
    "personaje": "Personaje 70"
   }
  ],
  "idiomas": {
   "audio": [
    "Japonés"
   ],
   "subtitulos": [
    "Japonés"
   ]
  },
  "temporadas": [
   {
    "temporada": 2,
    "anio": 2011,
    "episodios": [
     {
      "num": 1,
      "titulo": "Episodio 1",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 22,
  "titulo": "Contenido Genial 22",
  "tipo": "documental",
  "anio_lanzamiento": 2012,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 22, trata de muchas aventuras y dramas.",
  "generos": [
   "Drama",
   "Terror"
  ],
  "productora": "HBO",
  "disponible": true,
  "duracion_min": 112,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 22",
    "rol": "Guionista",
    "personaje": "Personaje 21"
   },
   {
    "persona": "Persona 22",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 71"
   }
  ],
  "idiomas": {
   "audio": [
    "Coreano"
   ],
   "subtitulos": [
    "Coreano"
   ]
  }
 },
 {
  "id_oracle": 23,
  "titulo": "Contenido Genial 23",
  "tipo": "cortometraje",
  "anio_lanzamiento": 2013,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 23, trata de muchas aventuras y dramas.",
  "generos": [
   "Terror"
  ],
  "productora": "Amazon Studios",
  "disponible": true,
  "duracion_min": 113,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 23",
    "rol": "Compositor",
    "personaje": "Personaje 22"
   },
   {
    "persona": "Persona 23",
    "rol": "Actor",
    "personaje": "Personaje 72"
   }
  ],
  "idiomas": {
   "audio": [
    "Chino"
   ],
   "subtitulos": [
    "Chino"
   ]
  }
 },
 {
  "id_oracle": 24,
  "titulo": "Contenido Genial 24",
  "tipo": "pelicula",
  "anio_lanzamiento": 2014,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 24, trata de muchas aventuras y dramas.",
  "generos": [
   "Ciencia Ficción",
   "Fantasía"
  ],
  "productora": "Apple",
  "disponible": true,
  "duracion_min": 114,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 24",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 23"
   },
   {
    "persona": "Persona 24",
    "rol": "Director",
    "personaje": "Personaje 73"
   }
  ],
  "idiomas": {
   "audio": [
    "Ruso"
   ],
   "subtitulos": [
    "Ruso"
   ]
  }
 },
 {
  "id_oracle": 25,
  "titulo": "Contenido Genial 25",
  "tipo": "serie",
  "anio_lanzamiento": 2015,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 25, trata de muchas aventuras y dramas.",
  "generos": [
   "Fantasía"
  ],
  "productora": "A24",
  "disponible": true,
  "duracion_min": 115,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 25",
    "rol": "Actor",
    "personaje": "Personaje 24"
   },
   {
    "persona": "Persona 25",
    "rol": "Productor",
    "personaje": "Personaje 74"
   }
  ],
  "idiomas": {
   "audio": [
    "Español"
   ],
   "subtitulos": [
    "Español"
   ]
  },
  "temporadas": [
   {
    "temporada": 1,
    "anio": 2015,
    "episodios": [
     {
      "num": 5,
      "titulo": "Episodio 5",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 26,
  "titulo": "Contenido Genial 26",
  "tipo": "documental",
  "anio_lanzamiento": 2016,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 26, trata de muchas aventuras y dramas.",
  "generos": [
   "Romance",
   "Documental"
  ],
  "productora": "Lionsgate",
  "disponible": true,
  "duracion_min": 116,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 26",
    "rol": "Director",
    "personaje": "Personaje 25"
   },
   {
    "persona": "Persona 26",
    "rol": "Guionista",
    "personaje": "Personaje 75"
   }
  ],
  "idiomas": {
   "audio": [
    "Inglés"
   ],
   "subtitulos": [
    "Inglés"
   ]
  }
 },
 {
  "id_oracle": 27,
  "titulo": "Contenido Genial 27",
  "tipo": "cortometraje",
  "anio_lanzamiento": 2017,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 27, trata de muchas aventuras y dramas.",
  "generos": [
   "Documental"
  ],
  "productora": "MGM",
  "disponible": true,
  "duracion_min": 117,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 27",
    "rol": "Productor",
    "personaje": "Personaje 26"
   },
   {
    "persona": "Persona 27",
    "rol": "Compositor",
    "personaje": "Personaje 76"
   }
  ],
  "idiomas": {
   "audio": [
    "Francés"
   ],
   "subtitulos": [
    "Francés"
   ]
  }
 },
 {
  "id_oracle": 28,
  "titulo": "Contenido Genial 28",
  "tipo": "pelicula",
  "anio_lanzamiento": 2018,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 28, trata de muchas aventuras y dramas.",
  "generos": [
   "Animación",
   "Aventura"
  ],
  "productora": "Miramax",
  "disponible": true,
  "duracion_min": 118,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 28",
    "rol": "Guionista",
    "personaje": "Personaje 27"
   },
   {
    "persona": "Persona 28",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 77"
   }
  ],
  "idiomas": {
   "audio": [
    "Alemán"
   ],
   "subtitulos": [
    "Alemán"
   ]
  }
 },
 {
  "id_oracle": 29,
  "titulo": "Contenido Genial 29",
  "tipo": "serie",
  "anio_lanzamiento": 2019,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 29, trata de muchas aventuras y dramas.",
  "generos": [
   "Aventura"
  ],
  "productora": "Studio Ghibli",
  "disponible": true,
  "duracion_min": 119,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 29",
    "rol": "Compositor",
    "personaje": "Personaje 28"
   },
   {
    "persona": "Persona 29",
    "rol": "Actor",
    "personaje": "Personaje 78"
   }
  ],
  "idiomas": {
   "audio": [
    "Italiano"
   ],
   "subtitulos": [
    "Italiano"
   ]
  },
  "temporadas": [
   {
    "temporada": 5,
    "anio": 2019,
    "episodios": [
     {
      "num": 9,
      "titulo": "Episodio 9",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 30,
  "titulo": "Contenido Genial 30",
  "tipo": "documental",
  "anio_lanzamiento": 2020,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 30, trata de muchas aventuras y dramas.",
  "generos": [
   "Misterio",
   "Crimen"
  ],
  "productora": "Warner Bros",
  "disponible": true,
  "duracion_min": 120,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 30",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 29"
   },
   {
    "persona": "Persona 30",
    "rol": "Director",
    "personaje": "Personaje 79"
   }
  ],
  "idiomas": {
   "audio": [
    "Portugués"
   ],
   "subtitulos": [
    "Portugués"
   ]
  }
 },
 {
  "id_oracle": 31,
  "titulo": "Contenido Genial 31",
  "tipo": "cortometraje",
  "anio_lanzamiento": 2021,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 31, trata de muchas aventuras y dramas.",
  "generos": [
   "Crimen"
  ],
  "productora": "Universal Pictures",
  "disponible": true,
  "duracion_min": 121,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 31",
    "rol": "Actor",
    "personaje": "Personaje 30"
   },
   {
    "persona": "Persona 31",
    "rol": "Productor",
    "personaje": "Personaje 80"
   }
  ],
  "idiomas": {
   "audio": [
    "Inglés"
   ],
   "subtitulos": [
    "Inglés"
   ]
  }
 },
 {
  "id_oracle": 32,
  "titulo": "Contenido Genial 32",
  "tipo": "pelicula",
  "anio_lanzamiento": 2022,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 32, trata de muchas aventuras y dramas.",
  "generos": [
   "Suspenso",
   "Musical"
  ],
  "productora": "Paramount",
  "disponible": true,
  "duracion_min": 122,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 32",
    "rol": "Director",
    "personaje": "Personaje 31"
   },
   {
    "persona": "Persona 32",
    "rol": "Guionista",
    "personaje": "Personaje 81"
   }
  ],
  "idiomas": {
   "audio": [
    "Francés"
   ],
   "subtitulos": [
    "Francés"
   ]
  }
 },
 {
  "id_oracle": 33,
  "titulo": "Contenido Genial 33",
  "tipo": "serie",
  "anio_lanzamiento": 2023,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 33, trata de muchas aventuras y dramas.",
  "generos": [
   "Musical"
  ],
  "productora": "20th Century Fox",
  "disponible": true,
  "duracion_min": 123,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 33",
    "rol": "Productor",
    "personaje": "Personaje 32"
   },
   {
    "persona": "Persona 33",
    "rol": "Compositor",
    "personaje": "Personaje 82"
   }
  ],
  "idiomas": {
   "audio": [
    "Alemán"
   ],
   "subtitulos": [
    "Alemán"
   ]
  },
  "temporadas": [
   {
    "temporada": 4,
    "anio": 2023,
    "episodios": [
     {
      "num": 3,
      "titulo": "Episodio 3",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 34,
  "titulo": "Contenido Genial 34",
  "tipo": "documental",
  "anio_lanzamiento": 2024,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 34, trata de muchas aventuras y dramas.",
  "generos": [
   "Familiar",
   "Deportes"
  ],
  "productora": "Sony Pictures",
  "disponible": true,
  "duracion_min": 124,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 34",
    "rol": "Guionista",
    "personaje": "Personaje 33"
   },
   {
    "persona": "Persona 34",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 83"
   }
  ],
  "idiomas": {
   "audio": [
    "Italiano"
   ],
   "subtitulos": [
    "Italiano"
   ]
  }
 },
 {
  "id_oracle": 35,
  "titulo": "Contenido Genial 35",
  "tipo": "cortometraje",
  "anio_lanzamiento": 1990,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 35, trata de muchas aventuras y dramas.",
  "generos": [
   "Deportes"
  ],
  "productora": "Walt Disney",
  "disponible": true,
  "duracion_min": 125,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 35",
    "rol": "Compositor",
    "personaje": "Personaje 34"
   },
   {
    "persona": "Persona 35",
    "rol": "Actor",
    "personaje": "Personaje 84"
   }
  ],
  "idiomas": {
   "audio": [
    "Portugués"
   ],
   "subtitulos": [
    "Portugués"
   ]
  }
 },
 {
  "id_oracle": 36,
  "titulo": "Contenido Genial 36",
  "tipo": "pelicula",
  "anio_lanzamiento": 1991,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 36, trata de muchas aventuras y dramas.",
  "generos": [
   "Historia",
   "Biografía"
  ],
  "productora": "Netflix",
  "disponible": true,
  "duracion_min": 126,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 36",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 35"
   },
   {
    "persona": "Persona 36",
    "rol": "Director",
    "personaje": "Personaje 85"
   }
  ],
  "idiomas": {
   "audio": [
    "Japonés"
   ],
   "subtitulos": [
    "Japonés"
   ]
  }
 },
 {
  "id_oracle": 37,
  "titulo": "Contenido Genial 37",
  "tipo": "serie",
  "anio_lanzamiento": 1992,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 37, trata de muchas aventuras y dramas.",
  "generos": [
   "Biografía"
  ],
  "productora": "HBO",
  "disponible": true,
  "duracion_min": 127,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 37",
    "rol": "Actor",
    "personaje": "Personaje 36"
   },
   {
    "persona": "Persona 37",
    "rol": "Productor",
    "personaje": "Personaje 86"
   }
  ],
  "idiomas": {
   "audio": [
    "Coreano"
   ],
   "subtitulos": [
    "Coreano"
   ]
  },
  "temporadas": [
   {
    "temporada": 3,
    "anio": 2013,
    "episodios": [
     {
      "num": 7,
      "titulo": "Episodio 7",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 38,
  "titulo": "Contenido Genial 38",
  "tipo": "documental",
  "anio_lanzamiento": 1993,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 38, trata de muchas aventuras y dramas.",
  "generos": [
   "Guerra",
   "Western"
  ],
  "productora": "Amazon Studios",
  "disponible": true,
  "duracion_min": 128,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 38",
    "rol": "Director",
    "personaje": "Personaje 37"
   },
   {
    "persona": "Persona 38",
    "rol": "Guionista",
    "personaje": "Personaje 87"
   }
  ],
  "idiomas": {
   "audio": [
    "Chino"
   ],
   "subtitulos": [
    "Chino"
   ]
  }
 },
 {
  "id_oracle": 39,
  "titulo": "Contenido Genial 39",
  "tipo": "cortometraje",
  "anio_lanzamiento": 1994,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 39, trata de muchas aventuras y dramas.",
  "generos": [
   "Western"
  ],
  "productora": "Apple",
  "disponible": true,
  "duracion_min": 129,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 39",
    "rol": "Productor",
    "personaje": "Personaje 38"
   },
   {
    "persona": "Persona 39",
    "rol": "Compositor",
    "personaje": "Personaje 88"
   }
  ],
  "idiomas": {
   "audio": [
    "Ruso"
   ],
   "subtitulos": [
    "Ruso"
   ]
  }
 },
 {
  "id_oracle": 40,
  "titulo": "Contenido Genial 40",
  "tipo": "pelicula",
  "anio_lanzamiento": 1995,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 40, trata de muchas aventuras y dramas.",
  "generos": [
   "Acción",
   "Comedia"
  ],
  "productora": "A24",
  "disponible": true,
  "duracion_min": 90,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 40",
    "rol": "Guionista",
    "personaje": "Personaje 39"
   },
   {
    "persona": "Persona 40",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 89"
   }
  ],
  "idiomas": {
   "audio": [
    "Español"
   ],
   "subtitulos": [
    "Español"
   ]
  }
 },
 {
  "id_oracle": 41,
  "titulo": "Contenido Genial 41",
  "tipo": "serie",
  "anio_lanzamiento": 1996,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 41, trata de muchas aventuras y dramas.",
  "generos": [
   "Comedia"
  ],
  "productora": "Lionsgate",
  "disponible": true,
  "duracion_min": 91,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 41",
    "rol": "Compositor",
    "personaje": "Personaje 40"
   },
   {
    "persona": "Persona 41",
    "rol": "Actor",
    "personaje": "Personaje 90"
   }
  ],
  "idiomas": {
   "audio": [
    "Inglés"
   ],
   "subtitulos": [
    "Inglés"
   ]
  },
  "temporadas": [
   {
    "temporada": 2,
    "anio": 2011,
    "episodios": [
     {
      "num": 1,
      "titulo": "Episodio 1",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 42,
  "titulo": "Contenido Genial 42",
  "tipo": "documental",
  "anio_lanzamiento": 1997,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 42, trata de muchas aventuras y dramas.",
  "generos": [
   "Drama",
   "Terror"
  ],
  "productora": "MGM",
  "disponible": true,
  "duracion_min": 92,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 42",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 41"
   },
   {
    "persona": "Persona 42",
    "rol": "Director",
    "personaje": "Personaje 91"
   }
  ],
  "idiomas": {
   "audio": [
    "Francés"
   ],
   "subtitulos": [
    "Francés"
   ]
  }
 },
 {
  "id_oracle": 43,
  "titulo": "Contenido Genial 43",
  "tipo": "cortometraje",
  "anio_lanzamiento": 1998,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 43, trata de muchas aventuras y dramas.",
  "generos": [
   "Terror"
  ],
  "productora": "Miramax",
  "disponible": true,
  "duracion_min": 93,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 43",
    "rol": "Actor",
    "personaje": "Personaje 42"
   },
   {
    "persona": "Persona 43",
    "rol": "Productor",
    "personaje": "Personaje 92"
   }
  ],
  "idiomas": {
   "audio": [
    "Alemán"
   ],
   "subtitulos": [
    "Alemán"
   ]
  }
 },
 {
  "id_oracle": 44,
  "titulo": "Contenido Genial 44",
  "tipo": "pelicula",
  "anio_lanzamiento": 1999,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 44, trata de muchas aventuras y dramas.",
  "generos": [
   "Ciencia Ficción",
   "Fantasía"
  ],
  "productora": "Studio Ghibli",
  "disponible": true,
  "duracion_min": 94,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 44",
    "rol": "Director",
    "personaje": "Personaje 43"
   },
   {
    "persona": "Persona 44",
    "rol": "Guionista",
    "personaje": "Personaje 93"
   }
  ],
  "idiomas": {
   "audio": [
    "Italiano"
   ],
   "subtitulos": [
    "Italiano"
   ]
  }
 },
 {
  "id_oracle": 45,
  "titulo": "Contenido Genial 45",
  "tipo": "serie",
  "anio_lanzamiento": 2000,
  "clasificacion": "16+",
  "sinopsis": "Sinopsis del contenido 45, trata de muchas aventuras y dramas.",
  "generos": [
   "Fantasía"
  ],
  "productora": "Warner Bros",
  "disponible": true,
  "duracion_min": 95,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 45",
    "rol": "Productor",
    "personaje": "Personaje 44"
   },
   {
    "persona": "Persona 45",
    "rol": "Compositor",
    "personaje": "Personaje 94"
   }
  ],
  "idiomas": {
   "audio": [
    "Portugués"
   ],
   "subtitulos": [
    "Portugués"
   ]
  },
  "temporadas": [
   {
    "temporada": 1,
    "anio": 2015,
    "episodios": [
     {
      "num": 5,
      "titulo": "Episodio 5",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 46,
  "titulo": "Contenido Genial 46",
  "tipo": "documental",
  "anio_lanzamiento": 2001,
  "clasificacion": "18+",
  "sinopsis": "Sinopsis del contenido 46, trata de muchas aventuras y dramas.",
  "generos": [
   "Romance",
   "Documental"
  ],
  "productora": "Universal Pictures",
  "disponible": true,
  "duracion_min": 96,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 46",
    "rol": "Guionista",
    "personaje": "Personaje 45"
   },
   {
    "persona": "Persona 46",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 95"
   }
  ],
  "idiomas": {
   "audio": [
    "Inglés"
   ],
   "subtitulos": [
    "Inglés"
   ]
  }
 },
 {
  "id_oracle": 47,
  "titulo": "Contenido Genial 47",
  "tipo": "cortometraje",
  "anio_lanzamiento": 2002,
  "clasificacion": "TV-MA",
  "sinopsis": "Sinopsis del contenido 47, trata de muchas aventuras y dramas.",
  "generos": [
   "Documental"
  ],
  "productora": "Paramount",
  "disponible": true,
  "duracion_min": 97,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 47",
    "rol": "Compositor",
    "personaje": "Personaje 46"
   },
   {
    "persona": "Persona 47",
    "rol": "Actor",
    "personaje": "Personaje 96"
   }
  ],
  "idiomas": {
   "audio": [
    "Francés"
   ],
   "subtitulos": [
    "Francés"
   ]
  }
 },
 {
  "id_oracle": 48,
  "titulo": "Contenido Genial 48",
  "tipo": "pelicula",
  "anio_lanzamiento": 2003,
  "clasificacion": "L",
  "sinopsis": "Sinopsis del contenido 48, trata de muchas aventuras y dramas.",
  "generos": [
   "Animación",
   "Aventura"
  ],
  "productora": "20th Century Fox",
  "disponible": true,
  "duracion_min": 98,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 48",
    "rol": "Director de Fotografía",
    "personaje": "Personaje 47"
   },
   {
    "persona": "Persona 48",
    "rol": "Director",
    "personaje": "Personaje 97"
   }
  ],
  "idiomas": {
   "audio": [
    "Alemán"
   ],
   "subtitulos": [
    "Alemán"
   ]
  }
 },
 {
  "id_oracle": 49,
  "titulo": "Contenido Genial 49",
  "tipo": "serie",
  "anio_lanzamiento": 2004,
  "clasificacion": "7+",
  "sinopsis": "Sinopsis del contenido 49, trata de muchas aventuras y dramas.",
  "generos": [
   "Aventura"
  ],
  "productora": "Sony Pictures",
  "disponible": true,
  "duracion_min": 99,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 49",
    "rol": "Actor",
    "personaje": "Personaje 48"
   },
   {
    "persona": "Persona 49",
    "rol": "Productor",
    "personaje": "Personaje 98"
   }
  ],
  "idiomas": {
   "audio": [
    "Italiano"
   ],
   "subtitulos": [
    "Italiano"
   ]
  },
  "temporadas": [
   {
    "temporada": 5,
    "anio": 2019,
    "episodios": [
     {
      "num": 9,
      "titulo": "Episodio 9",
      "duracion_min": 45
     }
    ]
   }
  ]
 },
 {
  "id_oracle": 50,
  "titulo": "Contenido Genial 50",
  "tipo": "documental",
  "anio_lanzamiento": 2005,
  "clasificacion": "13+",
  "sinopsis": "Sinopsis del contenido 50, trata de muchas aventuras y dramas.",
  "generos": [
   "Misterio",
   "Crimen"
  ],
  "productora": "Walt Disney",
  "disponible": true,
  "duracion_min": 100,
  "fecha_agregado": "2024-01-15T00:00:00Z",
  "reparto": [
   {
    "persona": "Persona 50",
    "rol": "Director",
    "personaje": "Personaje 49"
   },
   {
    "persona": "Persona 50",
    "rol": "Guionista",
    "personaje": "Personaje 99"
   }
  ],
  "idiomas": {
   "audio": [
    "Portugués"
   ],
   "subtitulos": [
    "Portugués"
   ]
  }
 }
];
docs.forEach(d => d.fecha_agregado = new Date(d.fecha_agregado));
db.contenidos.insertMany(docs);
db.contenidos.createIndex({ id_oracle: 1 }, { sparse: true });   // enlaza el documento con CONTENIDO.id_contenido de Oracle
db.contenidos.createIndex({ tipo: 1, generos: 1 });
print('Documentos insertados: ' + db.contenidos.countDocuments());
