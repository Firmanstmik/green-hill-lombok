import type { NotesLocale, NotesTopic } from '@/data/notesData';
import beach from '@/assets/greenhill/notes/note-beach.webp';
import evening from '@/assets/greenhill/notes/note-evening.webp';
import garden from '@/assets/greenhill/notes/note-garden.webp';
import hills from '@/assets/greenhill/notes/note-hills.webp';
import house from '@/assets/greenhill/notes/note-house.webp';
import plain from '@/assets/greenhill/notes/note-plain.webp';
import visit from '@/assets/greenhill/notes/note-visit.webp';
import { emptyNote, emptySection, emptyText, type NoteRecord, type NoteText } from '../domain/content';

/**
 * Seven notes written for Reece to start from. They are never shown by
 * themselves: the admin adds them as drafts when asked, and from then on they
 * are ordinary notes to edit, publish or delete. They hold no figures, no
 * market claims and nothing presented as Reece's own words.
 */
type Part = [heading: string, content: string, pullQuote?: string];
type Words = { title: string; excerpt: string; parts: Part[] };
type Starter = { slug: string; topic: NotesTopic; featured?: boolean; photo: string; alt: string; words: Record<NotesLocale, Words> };

export const STARTER_NOTES: Starter[] = [
  {
    slug: 'what-south-lombok-feels-like',
    topic: 'lombok',
    featured: true,
    photo: hills,
    alt: 'Bougainvillea above a green valley that runs down to the sea in South Lombok',
    words: {
      en: {
        title: 'What South Lombok feels like from the ground',
        excerpt: 'Maps and photographs show where a place is. They say much less about how it feels to spend a day there.',
        parts: [
          ['Hills first, then the sea', 'The south of Lombok is hilly. Roads climb, turn, and then the sea appears between two ridges. That shape decides a great deal: where the breeze reaches, which side of a slope keeps its shade, and how private a place feels even when a village is close by.\n\nIt also means that two pieces of land a short walk apart can feel like different places.'],
          ['A working landscape', 'This is not an empty coast. People farm here, graze animals and fish, and the land changes colour with the rain. Fields that are bright green in one season are gold in another. Anyone thinking about building here is joining something that already exists, and the best plans start by noticing it.', 'The best plans start by noticing what is already there.'],
          ['What to do with this', 'Come for more than an afternoon. Drive the small roads as well as the main one. Ask who lives nearby. None of that replaces proper checks, but it will tell you which questions are worth asking next.'],
        ],
      },
      id: {
        title: 'Rasanya Lombok Selatan, dilihat langsung dari lapangan',
        excerpt: 'Peta dan foto menunjukkan letak suatu tempat. Keduanya tidak banyak bercerita tentang rasanya menghabiskan satu hari di sana.',
        parts: [
          ['Bukit dulu, lalu laut', 'Lombok bagian selatan berbukit. Jalan menanjak, berbelok, lalu laut muncul di antara dua punggung bukit. Bentuk ini menentukan banyak hal: sampai di mana angin bertiup, sisi lereng mana yang tetap teduh, dan seberapa tenang suatu tempat terasa walaupun desa ada di dekatnya.\n\nArtinya, dua bidang lahan yang hanya berjarak beberapa menit jalan kaki bisa terasa seperti dua tempat yang berbeda.'],
          ['Alam yang hidup dan digarap', 'Ini bukan pesisir yang kosong. Orang bertani, menggembala, dan melaut di sini, dan warna lahan berubah mengikuti hujan. Ladang yang hijau terang di satu musim menjadi keemasan di musim lain. Siapa pun yang berpikir untuk membangun di sini sedang bergabung dengan sesuatu yang sudah ada, dan rencana terbaik dimulai dengan memperhatikannya.', 'Rencana terbaik dimulai dengan memperhatikan apa yang sudah ada.'],
          ['Langkah berikutnya', 'Datanglah lebih dari satu sore. Lewati jalan kecil, bukan hanya jalan utama. Tanyakan siapa yang tinggal di sekitarnya. Semua itu tidak menggantikan pemeriksaan yang semestinya, tetapi akan menunjukkan pertanyaan mana yang layak diajukan berikutnya.'],
        ],
      },
      nl: {
        title: 'Hoe Zuid-Lombok voelt als u er staat',
        excerpt: 'Kaarten en foto’s laten zien waar een plek ligt. Ze zeggen veel minder over hoe een dag daar voelt.',
        parts: [
          ['Eerst heuvels, dan de zee', 'Het zuiden van Lombok is heuvelachtig. Wegen klimmen, draaien, en dan verschijnt de zee tussen twee ruggen. Die vorm bepaalt veel: waar de wind komt, welke kant van een helling schaduw houdt, en hoe besloten een plek voelt, ook als er een dorp vlakbij ligt.\n\nHet betekent ook dat twee stukken grond op loopafstand van elkaar als verschillende plekken kunnen voelen.'],
          ['Een landschap in gebruik', 'Dit is geen lege kust. Mensen verbouwen hier gewassen, weiden dieren en vissen, en het land verkleurt met de regen. Velden die in het ene seizoen felgroen zijn, zijn in het andere goud. Wie hier wil bouwen, sluit aan bij iets dat al bestaat. De beste plannen beginnen met dat te zien.', 'De beste plannen beginnen met zien wat er al is.'],
          ['Wat u hiermee kunt', 'Kom voor meer dan een middag. Rijd ook de kleine wegen. Vraag wie er in de buurt woont. Dat vervangt geen goed onderzoek, maar het laat zien welke vragen u daarna het best kunt stellen.'],
        ],
      },
      es: {
        title: 'Cómo se siente el sur de Lombok sobre el terreno',
        excerpt: 'Los mapas y las fotografías muestran dónde está un lugar. Dicen mucho menos de cómo es pasar un día allí.',
        parts: [
          ['Primero las colinas, luego el mar', 'El sur de Lombok es montañoso. Los caminos suben, giran y, de pronto, el mar aparece entre dos crestas. Esa forma decide muchas cosas: hasta dónde llega la brisa, qué lado de la ladera conserva la sombra y cuánta intimidad ofrece un lugar aunque haya un pueblo cerca.\n\nTambién significa que dos terrenos a pocos minutos a pie pueden parecer lugares distintos.'],
          ['Un paisaje que se trabaja', 'No es una costa vacía. Aquí se cultiva, se pastorea y se pesca, y la tierra cambia de color con la lluvia. Campos que en una estación son de un verde intenso se vuelven dorados en otra. Quien piensa en construir aquí se suma a algo que ya existe, y los mejores planes empiezan por observarlo.', 'Los mejores planes empiezan por observar lo que ya está.'],
          ['Qué hacer con esto', 'Venga más de una tarde. Recorra también los caminos pequeños. Pregunte quién vive cerca. Nada de eso sustituye las comprobaciones necesarias, pero le mostrará qué preguntas conviene hacer después.'],
        ],
      },
    },
  },
  {
    slug: 'how-to-read-a-piece-of-land',
    topic: 'land',
    photo: plain,
    alt: 'A hillside of grass and young trees with the sea behind it',
    words: {
      en: {
        title: 'How to read a piece of land before asking its price',
        excerpt: 'Slope, water, access and neighbours tell you more on a first visit than a number does.',
        parts: [
          ['Walk the edges', 'Start at the boundary, not at the view. Walking the edge shows how the land really sits: where it drops, where water would run after heavy rain, and whether the shape on paper matches the shape underfoot. Ask how the boundary was measured and who was present.'],
          ['Look at how you arrived', 'The road that brought you there is part of the land. Is it public? Is it wide enough for a building truck? Does any part of it cross someone else’s property? Access that works today by friendly agreement is worth writing down properly.', 'The road that brought you there is part of the land.'],
          ['Then look around', 'What stands next door, and what could stand there later? Where would power and water come from? A price only means something once those answers are clear, because each of them can change what the land is useful for.'],
        ],
      },
      id: {
        title: 'Cara membaca sebidang lahan sebelum menanyakan harganya',
        excerpt: 'Kemiringan, air, akses, dan tetangga bercerita lebih banyak pada kunjungan pertama daripada sebuah angka.',
        parts: [
          ['Susuri batasnya', 'Mulailah dari batas lahan, bukan dari pemandangannya. Menyusuri tepinya menunjukkan bentuk lahan yang sebenarnya: di mana ia menurun, ke mana air mengalir setelah hujan deras, dan apakah bentuk di atas kertas sama dengan yang Anda pijak. Tanyakan bagaimana batas itu diukur dan siapa yang hadir saat itu.'],
          ['Perhatikan jalan masuknya', 'Jalan yang membawa Anda ke sana adalah bagian dari lahan itu. Apakah jalan umum? Cukup lebar untuk truk bangunan? Apakah ada bagian yang melewati tanah orang lain? Akses yang hari ini berjalan karena hubungan baik sebaiknya dituliskan secara resmi.', 'Jalan yang membawa Anda ke sana adalah bagian dari lahan itu.'],
          ['Lalu lihat sekelilingnya', 'Apa yang ada di sebelahnya, dan apa yang mungkin berdiri di sana nanti? Dari mana listrik dan air akan datang? Harga baru berarti setelah jawaban itu jelas, karena masing-masing bisa mengubah kegunaan lahan tersebut.'],
        ],
      },
      nl: {
        title: 'Een stuk grond lezen voordat u naar de prijs vraagt',
        excerpt: 'Helling, water, toegang en buren vertellen bij een eerste bezoek meer dan een bedrag.',
        parts: [
          ['Loop langs de randen', 'Begin bij de grens, niet bij het uitzicht. Langs de rand ziet u hoe de grond echt ligt: waar hij daalt, waar water na zware regen heen stroomt, en of de vorm op papier klopt met de vorm onder uw voeten. Vraag hoe de grens is gemeten en wie daarbij was.'],
          ['Kijk hoe u er bent gekomen', 'De weg erheen hoort bij de grond. Is hij openbaar? Breed genoeg voor een bouwvrachtwagen? Loopt een deel over het terrein van iemand anders? Toegang die nu werkt dankzij goede verstandhouding, legt u het best goed vast.', 'De weg erheen hoort bij de grond.'],
          ['Kijk dan om u heen', 'Wat staat ernaast, en wat zou daar later kunnen komen? Waar komen stroom en water vandaan? Een prijs zegt pas iets als die antwoorden duidelijk zijn, want elk antwoord kan veranderen waarvoor de grond geschikt is.'],
        ],
      },
      es: {
        title: 'Cómo leer un terreno antes de preguntar el precio',
        excerpt: 'La pendiente, el agua, el acceso y los vecinos dicen más en una primera visita que una cifra.',
        parts: [
          ['Recorra los límites', 'Empiece por el lindero, no por las vistas. Al recorrer el borde se ve cómo es realmente el terreno: dónde cae, por dónde correría el agua tras una lluvia fuerte y si la forma en el papel coincide con la que pisa. Pregunte cómo se midió el límite y quién estaba presente.'],
          ['Fíjese en cómo ha llegado', 'El camino que le trajo forma parte del terreno. ¿Es público? ¿Tiene anchura para un camión de obra? ¿Cruza en algún punto la propiedad de otra persona? Un acceso que hoy funciona por buena voluntad merece quedar bien escrito.', 'El camino que le trajo forma parte del terreno.'],
          ['Después mire alrededor', '¿Qué hay al lado y qué podría haber más adelante? ¿De dónde vendrían la luz y el agua? Un precio solo significa algo cuando esas respuestas están claras, porque cada una puede cambiar para qué sirve el terreno.'],
        ],
      },
    },
  },
  {
    slug: 'questions-before-the-view',
    topic: 'buying',
    photo: beach,
    alt: 'Clear shallow water and a pale beach in South Lombok',
    words: {
      en: {
        title: 'The questions to ask before you fall for the view',
        excerpt: 'A good view is easy to see. The things that make a purchase safe are not, so ask about them first.',
        parts: [
          ['Who owns it, and how', 'Ask to see the certificate and the name on it. Ask what type of title it is. Foreign buyers cannot hold freehold title in Indonesia in their own name, so the structure of a purchase matters as much as the place itself. A notary and an independent lawyer should explain which options fit your situation.'],
          ['What may be built', 'A plot can be beautiful and still not allow what you have in mind. Zoning decides what may be built, and it should be confirmed with the local authorities rather than taken from a conversation.', 'Ask the quiet questions while you can still walk away.'],
          ['What is still unknown', 'The most useful answer is sometimes “we do not know yet”. Write down what is confirmed, what is promised and what still needs checking. This note is general information, not legal, tax or investment advice.'],
        ],
      },
      id: {
        title: 'Pertanyaan yang perlu diajukan sebelum jatuh cinta pada pemandangannya',
        excerpt: 'Pemandangan indah mudah terlihat. Hal-hal yang membuat pembelian aman tidak, jadi tanyakan itu lebih dulu.',
        parts: [
          ['Siapa pemiliknya, dan dengan hak apa', 'Mintalah untuk melihat sertifikat dan nama yang tercantum. Tanyakan jenis haknya. Pembeli asing tidak dapat memegang Hak Milik di Indonesia atas nama sendiri, sehingga struktur pembelian sama pentingnya dengan lokasinya. Notaris dan penasihat hukum independen sebaiknya menjelaskan pilihan yang sesuai dengan situasi Anda.'],
          ['Apa yang boleh dibangun', 'Sebidang lahan bisa indah tetapi tetap tidak mengizinkan rencana Anda. Zonasi menentukan apa yang boleh dibangun, dan hal itu perlu dipastikan ke pemerintah setempat, bukan hanya dari percakapan.', 'Ajukan pertanyaan penting selagi Anda masih bisa mundur.'],
          ['Apa yang belum diketahui', 'Jawaban paling berguna kadang adalah “kami belum tahu”. Catat apa yang sudah pasti, apa yang dijanjikan, dan apa yang masih perlu diperiksa. Catatan ini adalah informasi umum, bukan nasihat hukum, pajak, atau investasi.'],
        ],
      },
      nl: {
        title: 'De vragen om te stellen voordat u voor het uitzicht valt',
        excerpt: 'Een mooi uitzicht ziet u meteen. Wat een aankoop veilig maakt niet, dus vraag daar eerst naar.',
        parts: [
          ['Van wie is het, en met welk recht', 'Vraag het certificaat te zien en de naam die erop staat. Vraag welk soort titel het is. Buitenlandse kopers kunnen in Indonesië geen volle eigendom op eigen naam hebben, dus de structuur van een aankoop telt net zo zwaar als de plek. Een notaris en een onafhankelijke jurist moeten uitleggen welke opties bij uw situatie passen.'],
          ['Wat er gebouwd mag worden', 'Een kavel kan prachtig zijn en toch niet toestaan wat u voor ogen heeft. Het bestemmingsplan bepaalt wat er mag komen. Laat dat bevestigen door de lokale overheid en ga niet af op een gesprek.', 'Stel de belangrijke vragen zolang u nog weg kunt lopen.'],
          ['Wat nog onbekend is', 'Het nuttigste antwoord is soms: “dat weten we nog niet”. Schrijf op wat bevestigd is, wat beloofd is en wat nog gecontroleerd moet worden. Deze note is algemene informatie, geen juridisch, fiscaal of beleggingsadvies.'],
        ],
      },
      es: {
        title: 'Las preguntas que conviene hacer antes de enamorarse de las vistas',
        excerpt: 'Unas buenas vistas se ven enseguida. Lo que hace segura una compra, no; por eso conviene preguntarlo primero.',
        parts: [
          ['De quién es y con qué derecho', 'Pida ver el certificado y el nombre que figura en él. Pregunte qué tipo de título es. Los compradores extranjeros no pueden tener la plena propiedad en Indonesia a su propio nombre, así que la estructura de la compra importa tanto como el lugar. Un notario y un abogado independiente deben explicarle qué opciones encajan con su situación.'],
          ['Qué se puede construir', 'Una parcela puede ser preciosa y aun así no permitir lo que usted imagina. La zonificación decide qué se puede construir y debe confirmarse con las autoridades locales, no en una conversación.', 'Haga las preguntas importantes mientras aún pueda retirarse.'],
          ['Qué falta por saber', 'A veces la respuesta más útil es «todavía no lo sabemos». Anote qué está confirmado, qué se ha prometido y qué falta por comprobar. Esta nota es información general, no asesoramiento legal, fiscal ni de inversión.'],
        ],
      },
    },
  },
  {
    slug: 'see-it-twice',
    topic: 'perspective',
    photo: evening,
    alt: 'Evening light over the hills and coast of South Lombok',
    words: {
      en: {
        title: 'See it in the morning, then again in the evening',
        excerpt: 'The same hillside is a different place at eight in the morning and at five in the afternoon.',
        parts: [
          ['What the morning shows', 'Morning light is honest. It shows the slope, the condition of the road and what the neighbours are doing. It is a good time to walk, measure and ask practical questions.'],
          ['What the evening shows', 'In the evening you learn how the place feels. Where does the sun go down? Does the wind drop? Is there music, traffic, or only insects? These are the hours most people will spend outside, and they rarely appear in a brochure.', 'A place has more than one face. Meet both before you decide.'],
          ['And if you can, in the rain', 'A wet day answers questions that a dry one hides. You see where water collects and whether the track is still passable. If you cannot be there yourself, ask someone who can to film it for you.'],
        ],
      },
      id: {
        title: 'Lihat di pagi hari, lalu lihat lagi di sore hari',
        excerpt: 'Lereng yang sama terasa seperti tempat berbeda pada pukul delapan pagi dan pukul lima sore.',
        parts: [
          ['Yang terlihat di pagi hari', 'Cahaya pagi itu jujur. Ia memperlihatkan kemiringan lahan, kondisi jalan, dan kegiatan warga sekitar. Ini waktu yang baik untuk berjalan, mengukur, dan mengajukan pertanyaan praktis.'],
          ['Yang terlihat di sore hari', 'Di sore hari Anda merasakan suasana tempatnya. Di mana matahari terbenam? Apakah angin mereda? Ada musik, kendaraan, atau hanya suara serangga? Pada jam-jam inilah kebanyakan orang duduk di luar, dan hal ini jarang muncul di brosur.', 'Sebuah tempat punya lebih dari satu wajah. Kenali keduanya sebelum memutuskan.'],
          ['Dan jika bisa, saat hujan', 'Hari hujan menjawab pertanyaan yang tersembunyi di hari kering. Anda melihat di mana air menggenang dan apakah jalan masih bisa dilalui. Jika Anda tidak bisa datang sendiri, mintalah seseorang merekamnya untuk Anda.'],
        ],
      },
      nl: {
        title: 'Bekijk het ’s ochtends, en daarna nog eens ’s avonds',
        excerpt: 'Dezelfde helling is om acht uur ’s ochtends een andere plek dan om vijf uur ’s middags.',
        parts: [
          ['Wat de ochtend laat zien', 'Ochtendlicht is eerlijk. U ziet de helling, de staat van de weg en wat de buren doen. Een goed moment om te lopen, te meten en praktische vragen te stellen.'],
          ['Wat de avond laat zien', '’s Avonds merkt u hoe de plek voelt. Waar gaat de zon onder? Gaat de wind liggen? Is er muziek, verkeer, of hoort u alleen insecten? In deze uren zitten de meeste mensen buiten, en ze staan zelden in een brochure.', 'Een plek heeft meer dan één gezicht. Leer ze beide kennen voordat u beslist.'],
          ['En als het kan, in de regen', 'Een natte dag beantwoordt vragen die een droge dag verbergt. U ziet waar water blijft staan en of het pad nog begaanbaar is. Kunt u er zelf niet zijn, vraag dan iemand om het voor u te filmen.'],
        ],
      },
      es: {
        title: 'Véalo por la mañana y vuelva al atardecer',
        excerpt: 'La misma ladera es un lugar distinto a las ocho de la mañana y a las cinco de la tarde.',
        parts: [
          ['Lo que muestra la mañana', 'La luz de la mañana es sincera. Muestra la pendiente, el estado del camino y lo que hacen los vecinos. Es un buen momento para caminar, medir y hacer preguntas prácticas.'],
          ['Lo que muestra la tarde', 'Al atardecer se descubre cómo se siente el lugar. ¿Dónde se pone el sol? ¿Amaina el viento? ¿Hay música, tráfico o solo insectos? Son las horas que la mayoría pasa al aire libre, y rara vez salen en un folleto.', 'Un lugar tiene más de una cara. Conozca ambas antes de decidir.'],
          ['Y, si puede, con lluvia', 'Un día de lluvia responde preguntas que uno seco esconde. Se ve dónde se acumula el agua y si el camino sigue siendo transitable. Si no puede estar allí, pida a alguien que lo grabe para usted.'],
        ],
      },
    },
  },
  {
    slug: 'let-the-land-lead',
    topic: 'development',
    photo: house,
    alt: 'A house with a planted terrace beside a long pool',
    words: {
      en: {
        title: 'Let the land lead the building',
        excerpt: 'The easiest house to live in is usually the one that argues least with its site.',
        parts: [
          ['Begin with what stays', 'Before drawing anything, decide what should not change: a mature tree, a natural terrace, the line of a ridge. What is kept gives a new building its age from the first day.'],
          ['Use the slope', 'Flattening a hillside is expensive, and the cut has to be held back for as long as the house stands. Following the slope usually means smaller levels, shorter walls and a view from more than one room. An engineer should study the ground before the plan is fixed.', 'What is kept gives a new building its age from the first day.'],
          ['Design for heat and rain', 'Deep roofs, shade on the afternoon side and air that can pass through a room do quiet work every day. So does a clear path for rainwater. They are decided early and are difficult to add later.'],
        ],
      },
      id: {
        title: 'Biarkan lahan yang memimpin bangunan',
        excerpt: 'Rumah yang paling nyaman dihuni biasanya adalah rumah yang paling sedikit melawan lahannya.',
        parts: [
          ['Mulai dari yang dipertahankan', 'Sebelum menggambar apa pun, tentukan apa yang tidak boleh berubah: pohon yang sudah besar, teras alami, garis punggung bukit. Apa yang dipertahankan membuat bangunan baru terasa matang sejak hari pertama.'],
          ['Manfaatkan kemiringan', 'Meratakan lereng itu mahal, dan potongannya harus ditahan selama rumah itu berdiri. Mengikuti lereng biasanya berarti lantai yang lebih kecil, dinding yang lebih pendek, dan pemandangan dari lebih dari satu ruangan. Insinyur sebaiknya memeriksa tanahnya sebelum rencana ditetapkan.', 'Apa yang dipertahankan membuat bangunan baru terasa matang sejak hari pertama.'],
          ['Rancang untuk panas dan hujan', 'Atap yang lebar, peneduh di sisi sore, dan udara yang bisa mengalir melalui ruangan bekerja diam-diam setiap hari. Begitu juga jalur air hujan yang jelas. Semua ini ditentukan di awal dan sulit ditambahkan belakangan.'],
        ],
      },
      nl: {
        title: 'Laat het land het gebouw leiden',
        excerpt: 'Het prettigste huis om in te wonen is meestal het huis dat zich het minst verzet tegen zijn plek.',
        parts: [
          ['Begin met wat blijft', 'Bepaal voordat u iets tekent wat niet mag veranderen: een volgroeide boom, een natuurlijk terras, de lijn van een heuvelrug. Wat blijft, geeft een nieuw gebouw vanaf de eerste dag karakter.'],
          ['Gebruik de helling', 'Een helling vlak maken is duur, en de afgraving moet worden gekeerd zolang het huis er staat. De helling volgen betekent meestal kleinere niveaus, lagere muren en uitzicht vanuit meer dan één kamer. Laat een ingenieur de bodem onderzoeken voordat het plan vastligt.', 'Wat blijft, geeft een nieuw gebouw vanaf de eerste dag karakter.'],
          ['Ontwerp voor warmte en regen', 'Diepe daken, schaduw aan de middagkant en lucht die door een kamer kan stromen doen elke dag stil hun werk. Dat geldt ook voor een duidelijke afvoer van regenwater. Zulke keuzes maakt u vroeg en zijn later moeilijk toe te voegen.'],
        ],
      },
      es: {
        title: 'Deje que el terreno guíe la construcción',
        excerpt: 'La casa más fácil de habitar suele ser la que menos discute con su terreno.',
        parts: [
          ['Empiece por lo que se queda', 'Antes de dibujar nada, decida qué no debe cambiar: un árbol maduro, una terraza natural, la línea de una cresta. Lo que se conserva da carácter a un edificio nuevo desde el primer día.'],
          ['Aproveche la pendiente', 'Aplanar una ladera es caro, y el corte tendrá que sostenerse mientras la casa siga en pie. Seguir la pendiente suele dar niveles más pequeños, muros más bajos y vistas desde más de una habitación. Un ingeniero debería estudiar el suelo antes de cerrar el plan.', 'Lo que se conserva da carácter a un edificio nuevo desde el primer día.'],
          ['Diseñe para el calor y la lluvia', 'Los aleros profundos, la sombra en el lado de la tarde y el aire que cruza una habitación trabajan en silencio cada día. También un recorrido claro para el agua de lluvia. Se deciden al principio y son difíciles de añadir después.'],
        ],
      },
    },
  },
  {
    slug: 'what-guests-remember',
    topic: 'hospitality',
    photo: garden,
    alt: 'A pool under palms at the edge of a turquoise sea',
    words: {
      en: {
        title: 'What guests remember after they leave',
        excerpt: 'Seldom the size of the room. More often the arrival, the quiet and the person who welcomed them.',
        parts: [
          ['The first ten minutes', 'A stay begins before the door. An entrance that is easy to find, shade to step into and somewhere to put a bag down will do more than a large lobby. If you are planning a place for guests, walk the arrival yourself, at night as well.'],
          ['Quiet is something you design', 'Distance between rooms, planting and the position of pumps and kitchens decide how quiet a place is. None of it shows in a photograph, and all of it is noticed on the first night.', 'Quiet does not show in a photograph. It is noticed on the first night.'],
          ['People from here', 'The warmest places are run with people who know the area. Think about who will work there, and how the place can be good for the village next to it, while the plan is still on paper.'],
        ],
      },
      id: {
        title: 'Yang diingat tamu setelah mereka pulang',
        excerpt: 'Jarang soal luas kamar. Lebih sering soal saat tiba, ketenangan, dan orang yang menyambut mereka.',
        parts: [
          ['Sepuluh menit pertama', 'Masa menginap dimulai sebelum pintu kamar. Pintu masuk yang mudah ditemukan, tempat teduh, dan tempat meletakkan tas lebih berarti daripada lobi yang besar. Jika Anda merencanakan tempat untuk tamu, cobalah sendiri jalur kedatangannya, juga di malam hari.'],
          ['Ketenangan itu dirancang', 'Jarak antarkamar, tanaman, serta letak pompa dan dapur menentukan seberapa tenang suatu tempat. Tidak satu pun terlihat di foto, tetapi semuanya terasa di malam pertama.', 'Ketenangan tidak terlihat di foto. Ia terasa di malam pertama.'],
          ['Orang-orang setempat', 'Tempat yang paling hangat dikelola bersama orang yang mengenal daerahnya. Pikirkan siapa yang akan bekerja di sana, dan bagaimana tempat itu bisa bermanfaat bagi desa di sebelahnya, selagi rencananya masih di atas kertas.'],
        ],
      },
      nl: {
        title: 'Wat gasten zich herinneren als ze weer weg zijn',
        excerpt: 'Zelden de grootte van de kamer. Vaker de aankomst, de rust en degene die hen ontving.',
        parts: [
          ['De eerste tien minuten', 'Een verblijf begint vóór de deur. Een ingang die u makkelijk vindt, schaduw en een plek om een tas neer te zetten doen meer dan een grote lobby. Plant u een plek voor gasten, loop de aankomst dan zelf, ook in het donker.'],
          ['Rust ontwerpt u', 'Afstand tussen kamers, beplanting en de plaats van pompen en keukens bepalen hoe stil het is. Op een foto ziet u daar niets van, en in de eerste nacht merkt u alles.', 'Rust ziet u niet op een foto. U merkt haar in de eerste nacht.'],
          ['Mensen van hier', 'De hartelijkste plekken worden gerund met mensen die de omgeving kennen. Bedenk wie er gaat werken, en hoe de plek ook goed kan zijn voor het dorp ernaast, zolang het plan nog op papier staat.'],
        ],
      },
      es: {
        title: 'Lo que recuerdan los huéspedes cuando se van',
        excerpt: 'Pocas veces el tamaño de la habitación. Más a menudo la llegada, el silencio y quien les dio la bienvenida.',
        parts: [
          ['Los primeros diez minutos', 'Una estancia empieza antes de la puerta. Una entrada fácil de encontrar, sombra y un sitio donde dejar la maleta hacen más que un gran vestíbulo. Si planea un lugar para huéspedes, recorra usted mismo la llegada, también de noche.'],
          ['El silencio se diseña', 'La distancia entre habitaciones, la vegetación y la posición de bombas y cocinas deciden cuánto silencio hay. Nada de eso sale en una fotografía y todo se nota la primera noche.', 'El silencio no sale en una fotografía. Se nota la primera noche.'],
          ['Gente de aquí', 'Los lugares más cálidos se llevan con personas que conocen la zona. Piense quién trabajará allí, y cómo puede ser bueno también para el pueblo vecino, mientras el plan aún está en el papel.'],
        ],
      },
    },
  },
  {
    slug: 'from-first-conversation-to-site-visit',
    topic: 'buying',
    photo: visit,
    alt: 'A scooter stopped on a track below the hills',
    words: {
      en: {
        title: 'From a first conversation to a site visit',
        excerpt: 'What helps to have ready before you call, and what a first visit is really for.',
        parts: [
          ['Before you talk', 'You do not need a finished plan. It helps to know three things: what you would like to do with the land, roughly when, and what would make you say no. The last one saves the most time.'],
          ['On the visit', 'A visit is for looking, not for deciding. Wear shoes you can walk in, take your own photographs and keep a list of anything that is unclear. It is normal to leave with more questions than you brought.', 'A visit is for looking, not for deciding.'],
          ['Afterwards', 'Let a few days pass. If the place still holds your attention, the next step is careful checking with independent professionals. Nothing in this process obliges you to buy.'],
        ],
      },
      id: {
        title: 'Dari percakapan pertama hingga kunjungan ke lokasi',
        excerpt: 'Apa yang sebaiknya disiapkan sebelum menghubungi kami, dan untuk apa sebenarnya kunjungan pertama.',
        parts: [
          ['Sebelum berbicara', 'Anda tidak perlu punya rencana yang sudah jadi. Ada tiga hal yang membantu: apa yang ingin Anda lakukan dengan lahannya, kira-kira kapan, dan apa yang akan membuat Anda berkata tidak. Hal terakhir paling banyak menghemat waktu.'],
          ['Saat kunjungan', 'Kunjungan adalah waktu untuk melihat, bukan untuk memutuskan. Pakai sepatu yang nyaman untuk berjalan, ambil foto sendiri, dan catat semua yang belum jelas. Wajar jika Anda pulang dengan lebih banyak pertanyaan.', 'Kunjungan adalah waktu untuk melihat, bukan untuk memutuskan.'],
          ['Setelahnya', 'Beri jeda beberapa hari. Jika tempat itu masih menarik perhatian Anda, langkah berikutnya adalah pemeriksaan teliti bersama tenaga profesional independen. Tidak ada bagian dari proses ini yang mewajibkan Anda membeli.'],
        ],
      },
      nl: {
        title: 'Van een eerste gesprek naar een bezoek ter plaatse',
        excerpt: 'Wat u het best klaar heeft voordat u belt, en waar een eerste bezoek echt voor is.',
        parts: [
          ['Voor het gesprek', 'U heeft geen kant-en-klaar plan nodig. Drie dingen helpen: wat u met de grond wilt doen, ongeveer wanneer, en wat voor u een reden is om nee te zeggen. Dat laatste bespaart de meeste tijd.'],
          ['Tijdens het bezoek', 'Een bezoek is om te kijken, niet om te beslissen. Draag schoenen waarop u kunt lopen, maak eigen foto’s en noteer alles wat onduidelijk is. Het is normaal dat u met meer vragen vertrekt dan u had.', 'Een bezoek is om te kijken, niet om te beslissen.'],
          ['Daarna', 'Laat er een paar dagen overheen gaan. Blijft de plek u bezighouden, dan is zorgvuldig onderzoek met onafhankelijke professionals de volgende stap. Niets in dit proces verplicht u om te kopen.'],
        ],
      },
      es: {
        title: 'De una primera conversación a la visita',
        excerpt: 'Qué conviene tener preparado antes de llamar y para qué sirve de verdad una primera visita.',
        parts: [
          ['Antes de hablar', 'No necesita un plan terminado. Ayuda saber tres cosas: qué le gustaría hacer con el terreno, más o menos cuándo y qué le haría decir que no. Esto último es lo que más tiempo ahorra.'],
          ['Durante la visita', 'Una visita es para mirar, no para decidir. Lleve calzado cómodo, haga sus propias fotografías y apunte todo lo que no quede claro. Es normal irse con más preguntas de las que traía.', 'Una visita es para mirar, no para decidir.'],
          ['Después', 'Deje pasar unos días. Si el lugar sigue en su cabeza, el siguiente paso es una comprobación cuidadosa con profesionales independientes. Nada en este proceso le obliga a comprar.'],
        ],
      },
    },
  },
];

function textOf({ title, excerpt, parts }: Words): NoteText {
  return { ...emptyText(), title, excerpt, sections: parts.map(([heading, content, pullQuote = '']) => ({ ...emptySection(), heading, content, pullQuote })) };
}

export function starterRecord(starter: Starter, coverImage: string): NoteRecord {
  const { words } = starter;
  return {
    ...emptyNote(),
    slug: starter.slug,
    topic: starter.topic,
    author: 'Green Hill',
    featured: starter.featured === true,
    coverImage,
    coverAlt: starter.alt,
    translations: { en: textOf(words.en), id: textOf(words.id), nl: textOf(words.nl), es: textOf(words.es) },
  };
}

/** Saves each prepared note as a draft, skipping any that is already there. The lead comes last, so it heads the list. */
export async function addStarterNotes(
  existing: string[],
  actions: { save: (note: NoteRecord, expected: null) => Promise<unknown>; upload: (file: File) => Promise<string> },
): Promise<number> {
  const missing = STARTER_NOTES.filter((starter) => !existing.includes(starter.slug)).reverse();
  for (const starter of missing) {
    const photo = await (await fetch(starter.photo)).blob();
    const cover = await actions.upload(new File([photo], `${starter.slug}.webp`, { type: 'image/webp' }));
    await actions.save(starterRecord(starter, cover), null);
  }
  return missing.length;
}
