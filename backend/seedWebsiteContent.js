import sequelize from './config/database.js';
import PageContent from './models/PageContent.js';
import GalleryImage from './models/GalleryImage.js';
import dotenv from 'dotenv';

dotenv.config();

const seedContent = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to DB');

    const pages = [
      {
        pageName: 'home',
        contentData: {
          heroTitle: "Shree Sai Bhajan Sanskrutik Mandal",
          heroSubtitle: "Dedicated to the teachings of Sai Baba, fostering spiritual growth and community welfare in Mumbai.",
          introTitle: "Om Sairam.",
          introText: "Welcome to Shree Sai Bhajan Sanskrutik Mandal. Since our inception, we have devoted ourselves to the spiritual teachings of Sai Baba, organizing community events, the annual Shirdi Palki, and large-scale Bhandaras.",
          heroImage: "/hero_saibaba.jpg",
          quoteText: "\"Our mission is simple: to bring people together through meaningful events and inspire collective growth, harmony, and love.\"",
          quoteAuthor: "The Founder's Vision",
          journeyTitle: "A thousand steps of <span class=\"italic text-stone-500\">faith.</span>",
          journeySubtitle: "The Sacred Journey",
          journeyText1: "Every year on December 23rd, our family of over 1,200 devotees embarks on an eight-day foot pilgrimage from Bhandup to the Shirdi Sai Mandir.",
          journeyText2: "It is not just a walk; it is a profound spiritual experience where barriers dissolve, and we walk as one breathing entity towards divine grace. After the journey, we gather hundreds of thousands for the grand Sai Bhandara.",
          communityTitle: "Devotion in <span class=\"italic text-stone-500\">action.</span>",
          communitySubtitle: "Sai Bhajan Jeevan Aadhar",
          communityText1: "True devotion extends beyond the temple walls. In 2017, we expanded our roots into active social service to support the community that surrounds us.",
          communityText2: "From organizing crucial blood donation camps and health checkups, to supporting education and environmental sustainability—we believe that serving humanity is the highest form of worship.",
          journalTitle: "Journal &<br/><i class=\"text-stone-400\">Updates</i>",
          journalText: "Stay connected with our latest events, announcements, and preparations for the upcoming Padayatra.",
          updates: [
            { date: "August 25, 2026", title: "Preparations for the 15th Annual Bhandup to Shirdi Padayatra have officially begun." },
            { date: "August 10, 2026", title: "A heartfelt thank you to everyone who participated in the Ganesh Nagar blood donation camp." },
            { date: "July 28, 2026", title: "New traditional Bhajan instruments donated by devotees to elevate our Thursday gatherings." }
          ]
        }
      },
      {
        pageName: 'about',
        contentData: {
          title: "Our <span class=\"italic text-stone-500 font-light\">Story.</span>",
          text: "Founded on the principles of Shraddha (Faith) and Saburi (Patience), Shree Sai Bhajan Sanskrutik Mandal has been a beacon of devotion in Bhandup, Mumbai.\n\nOver the years, we have grown from a small group of devotees to a massive family that conducts daily Aartis, community service, and the monumental 40-kilometer daily foot pilgrimage to Shirdi.\n\nOur mission is to spread Sai Baba's message of universal love and to serve the community through food distribution, medical camps, and spiritual gatherings.",
          imageUrl: "/hero_saibaba.jpg"
        }
      },
      {
        pageName: 'activities',
        contentData: {
          title: "Journeys of <span class=\"italic text-stone-500 font-light\">grace.</span>",
          text: "Discover the spiritual milestones and social welfare programs that define the heartbeat of Shree Sai Bhajan Sanskrutik Mandal.",
          eventsImage: "",
          sections: [
            {
              id: "1",
              title: "Shree Sai <br/><span class=\"italic text-stone-500 font-light\">Palki Siddha</span>",
              subtitle: "01.",
              text1: "This is a deeply sacred process rooted in the teachings of \"Sai Charitra\". Members of our institution walk door to door with humility, asking for grocery essentials for the Sai Bhandara.",
              text2: "This humble act strips away ego, fosters profound community participation, and reminds us that every grain offered with love contributes to the divine feast.",
              image: "/darshan_view.jpg",
              theme: "orange"
            },
            {
              id: "2",
              title: "The Annual <br/><span class=\"italic text-stone-500 font-light\">Sai Palki</span>",
              subtitle: "02.",
              text1: "Celebrated every year on December 23rd, this is the cornerstone of our devotion. Thousands of Sai devotees embark on an eight-day foot pilgrimage from Bhandup to the Shirdi Sai Mandir.",
              text2: "Over 1,200 devotees walk together, covering approximately 40 kilometers each day. With scheduled halts for meals and rest, the journey is a moving temple—a test of endurance transformed into pure spiritual ecstasy.",
              image: "/hero_saibaba.jpg",
              theme: "amber"
            },
            {
              id: "3",
              title: "The Grand <br/><span class=\"italic text-stone-500 font-light\">Sai Bhandara</span>",
              subtitle: "03.",
              text1: "Upon the magnificent return of the Sai Palki procession, we host the grand Sai Bhandara. It is a breathtaking sight of unity and grace.",
              text2: "Hundreds of thousands of devotees from across Mumbai gather at our premises. They come for the Palki darshan and stay to partake in the Maha Prasad (sacred meal). In this vast gathering, everyone is equal under the loving gaze of Sai Baba.",
              image: "/darshan_view.jpg",
              theme: "stone"
            }
          ]
        }
      },
      {
        pageName: 'contact',
        contentData: {
          address: "Registered Address:\n26 AADARSH CO OP HSG SOC, S ROAD\nBHANDUP WEST, MUMBAI\nMAHARASHTRA, 400078.",
          phone: "+91 98699 83860",
          email: "info@shreesaibhajan.org"
        }
      }
    ];

    for (const page of pages) {
      const existing = await PageContent.findByPk(page.pageName);
      if (!existing) {
        await PageContent.create(page);
        console.log(`Seeded ${page.pageName}`);
      } else {
        await existing.update({ contentData: page.contentData });
        console.log(`Updated ${page.pageName}`);
      }
    }

    // Seed Sample Galleries (1-2 images each across all Mandal initiatives)
    await GalleryImage.sync();
    const sampleGalleries = [
      // 1. धार्मिक उपक्रम
      {
        imageUrl: "/gallery/dharmik-1.jpg",
        title: "श्री साई पालखी दर्शन व महाआरती",
        groupName: "धार्मिक उपक्रम (Religious)",
        order: 1
      },
      {
        imageUrl: "/gallery/dharmik-2.jpg",
        title: "श्री साई सच्चरित्र अखंड पारायण सोहळा",
        groupName: "धार्मिक उपक्रम (Religious)",
        order: 2
      },
      // 2. शैक्षणिक उपक्रम
      {
        imageUrl: "/gallery/shaikshanik-1.jpg",
        title: "विद्यार्थी दत्तक योजना - मोफत शालेय साहित्य व गणवेश वाटप",
        groupName: "शैक्षणिक उपक्रम (Educational)",
        order: 3
      },
      {
        imageUrl: "/gallery/shaikshanik-2.jpg",
        title: "अभ्यास केंद्र व गुणवंत विद्यार्थी सत्कार सोहळा",
        groupName: "शैक्षणिक उपक्रम (Educational)",
        order: 4
      },
      // 3. आरोग्य सेवा
      {
        imageUrl: "/gallery/aarogya-1.jpg",
        title: "भव्य रक्तदान शिबिर - जीवनदान सेवा",
        groupName: "आरोग्य सेवा (Healthcare)",
        order: 5
      },
      {
        imageUrl: "/gallery/aarogya-2.jpg",
        title: "आदिवासी पाड्यांमध्ये मोफत आरोग्य तपासणी व औषधोपचार शिबिर",
        groupName: "आरोग्य सेवा (Healthcare)",
        order: 6
      },
      // 4. पर्यावरण संवर्धन
      {
        imageUrl: "/gallery/paryavaran-1.jpg",
        title: "'झाडे लावा झाडे जगवा' - भव्य वृक्षारोपण मोहीम",
        groupName: "पर्यावरण संवर्धन (Environment)",
        order: 7
      },
      {
        imageUrl: "/gallery/paryavaran-2.jpg",
        title: "स्वच्छ भारत अभियान - पदयात्रा मार्गावर स्वच्छता मोहीम",
        groupName: "पर्यावरण संवर्धन (Environment)",
        order: 8
      },
      // 5. सामाजिक सेवा
      {
        imageUrl: "/gallery/samajik-1.jpg",
        title: "धान्य व किराणा शिधा वाटप सेवा",
        groupName: "सामाजिक सेवा (Social Welfare)",
        order: 9
      },
      {
        imageUrl: "/gallery/samajik-2.jpg",
        title: "अन्नछत्र व गरजू कुटुंब सहाय्य उपक्रम",
        groupName: "सामाजिक सेवा (Social Welfare)",
        order: 10
      },
      // 6. सांस्कृतिक उपक्रम
      {
        imageUrl: "/gallery/sanskrutik-1.jpg",
        title: "अखंड हरिनाम सप्ताह व भक्तिमय भजन संध्या",
        groupName: "सांस्कृतिक उपक्रम (Cultural)",
        order: 11
      },
      {
        imageUrl: "/gallery/sanskrutik-2.jpg",
        title: "पारंपारिक लेझीम व ढोल-ताशा पथक सांस्कृतिक सोहळा",
        groupName: "सांस्कृतिक उपक्रम (Cultural)",
        order: 12
      },
      // 7. वार्षिक शिर्डी पदयात्रा
      {
        imageUrl: "/gallery/padyatra-1.jpg",
        title: "भांडुप ते शिर्डी भव्य पालखी पदयात्रा प्रस्थान सोहळा (२३ ते ३१ डिसेंबर)",
        groupName: "वार्षिक शिर्डी पदयात्रा (Shirdi Padyatra)",
        order: 13
      },
      {
        imageUrl: "/gallery/padyatra-2.jpg",
        title: "हजारो साईभक्तांचा भक्तीमय पायी प्रवास (अखंड वारी)",
        groupName: "वार्षिक शिर्डी पदयात्रा (Shirdi Padyatra)",
        order: 14
      },
      // 8. भव्य साई भंडारा
      {
        imageUrl: "/gallery/bhandara-1.jpg",
        title: "भव्य साई भंडारा - महाप्रसाद तयारी सोहळा",
        groupName: "भव्य साई भंडारा (Grand Sai Bhandara)",
        order: 15
      },
      {
        imageUrl: "/gallery/bhandara-2.jpg",
        title: "दीड लाखाहून अधिक भाविकांना महाप्रसाद वाटप व सहभोजन",
        groupName: "भव्य साई भंडारा (Grand Sai Bhandara)",
        order: 16
      }
    ];

    for (const gImg of sampleGalleries) {
      const existingImg = await GalleryImage.findOne({ where: { imageUrl: gImg.imageUrl } });
      if (!existingImg) {
        await GalleryImage.create(gImg);
        console.log(`Seeded gallery image: ${gImg.title}`);
      } else {
        await existingImg.update({
          title: gImg.title,
          groupName: gImg.groupName,
          order: gImg.order
        });
        console.log(`Updated gallery image: ${gImg.title}`);
      }
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedContent();
