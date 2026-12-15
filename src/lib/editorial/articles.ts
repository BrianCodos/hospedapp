export const articles = [
  {
    slug: "madrid-cinco-imprescindibles",
    title: "5 cosas que no te puedes perder en Madrid",
    category: "Madrid · Guía de ciudad",
    image: "photo-1792002118439-4db704a302af",
    alt: "Panorámica de Madrid",
    destination: "Madrid",
    excerpt: "Arte, paseos y plazas para descubrir la ciudad a tu ritmo.",
    intro:
      "Madrid invita a combinar grandes visitas con momentos sin agenda. Estas cinco paradas son un punto de partida para tu primera escapada; repártelas entre varios días para disfrutarlas con calma.",
    sections: [
      {
        title: "1. Pasear por El Retiro",
        text: "Reserva un rato para caminar por el parque y descansar junto al Estanque Grande. Es una pausa agradable entre visitas culturales y paseos por el centro.",
      },
      {
        title: "2. Elegir una visita al Museo del Prado",
        text: "Dedica tiempo al arte sin intentar verlo todo. Elige las salas que más te interesen y consulta las entradas y los horarios oficiales antes de organizar la visita.",
      },
      {
        title: "3. Detenerte en la Plaza Mayor",
        text: "Acércate a sus soportales y observa la vida de la plaza. Puedes convertir esta parada en el comienzo de un paseo por las calles del centro.",
      },
      {
        title: "4. Descubrir el entorno del Palacio Real",
        text: "La Plaza de Oriente es una buena parada para contemplar el conjunto monumental. Si quieres entrar al palacio, comprueba las condiciones de visita antes de ir.",
      },
      {
        title: "5. Recorrer la Gran Vía",
        text: "Pasea mirando sus edificios y deja un hueco para el espectáculo que te apetezca. Consulta la programación de los teatros para elegir un plan de noche.",
      },
    ],
    source: {
      label: "Turismo de España: visitas imprescindibles en Madrid",
      url: "https://www.spain.info/es/descubrir-espana/madrid-visitas-imprescindibles/",
    },
  },
  {
    slug: "primera-feria-sevilla",
    title: "Tu primera Feria de Sevilla, sin prisas",
    category: "Sevilla · Cultura y fiestas",
    image: "photo-1634010405255-2ce3fdd0946d",
    alt: "Arquitectura de Sevilla",
    destination: "Sevilla",
    excerpt: "Una guía para acercarte a sus tradiciones y preparar tu visita.",
    intro:
      "La Feria forma parte de la identidad de Sevilla: música, encuentros y tradición conviven en el Real. Preparar algunos detalles te ayuda a disfrutar del ambiente sin convertir la visita en una carrera.",
    sections: [
      {
        title: "Comprueba la edición que vas a visitar",
        text: "Consulta las fechas, el programa y la información de transporte de la edición correspondiente en los canales oficiales. No organices el viaje basándote únicamente en el nombre Feria de Abril.",
      },
      {
        title: "Infórmate sobre las casetas",
        text: "Las casetas son espacios de encuentro y no todas tienen el mismo acceso. Localiza las de acceso público y consulta sus condiciones antes de acudir.",
      },
      {
        title: "Prepara un recorrido sencillo",
        text: "Elige un punto de encuentro con tus acompañantes y guarda la información del regreso. Lleva calzado cómodo y deja tiempo para parar, comer y disfrutar del paseo.",
      },
      {
        title: "Deja espacio para conocer Sevilla",
        text: "Combina la feria con un día de paseo por la ciudad. Evita llenar cada hora: una estancia con margen permite descansar y adaptar los planes al grupo.",
      },
    ],
    source: {
      label: "Visita Sevilla: consejos para disfrutar de la Feria",
      url: "https://visitasevilla.es/10-consejos-para-disfrutar-de-la-feria-de-abril-como-un-autentico-sevillano/",
    },
  },
  {
    slug: "escapada-fin-de-semana",
    title: "Cómo preparar una escapada de fin de semana",
    category: "Inspiración · Consejos de viaje",
    image: "photo-1512753360435-329c4535a9a7",
    alt: "Atardecer sobre Málaga",
    destination: "Málaga",
    excerpt:
      "Menos agenda y más momentos: ideas para aprovechar dos días fuera.",
    intro:
      "Una escapada no necesita una lista interminable de visitas. Empieza por elegir qué te apetece: pasear, descubrir cultura, compartir una buena mesa o descansar. Esa decisión hará más fácil organizar el resto.",
    sections: [
      {
        title: "Elige un plan principal por día",
        text: "Reserva una actividad que te ilusione y deja libres las horas de alrededor. Así podrás alargar una sobremesa, volver a un lugar que te gustó o descansar sin sentir que pierdes el viaje.",
      },
      {
        title: "Agrupa las visitas por zonas",
        text: "Marca en un mapa los lugares que te interesan antes de ordenar el recorrido. Prioriza trayectos sencillos y cuenta también el tiempo de desplazamiento desde tu alojamiento.",
      },
      {
        title: "Organiza la llegada",
        text: "Revisa las fechas, el número de viajeros y las indicaciones de entrada. Guarda el número de reserva para tener a mano los detalles de tu estancia cuando los necesites.",
      },
      {
        title: "Prepara una alternativa",
        text: "Anota un plan a cubierto y otro al aire libre. La idea es poder cambiar de rumbo según el tiempo y las ganas, sin tener que empezar a organizar todo de nuevo.",
      },
    ],
    source: null,
  },
];
export type TravelArticle = (typeof articles)[number];
