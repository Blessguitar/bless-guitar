"use client";

import { useEffect, useState } from "react";
import { IntroVideoCard } from "./IntroVideoCard";
import { AuthNavButton } from "@/components/AuthNavButton";
import { PaymentModal } from "@/components/PaymentModal";
import { SupportChatWidget } from "@/components/SupportChatWidget";
import { createClient } from "@/lib/supabase/client";

interface BeginnerLesson {
  number: number;
  title: string;
  duration: string;
  summary: string;
  isFree: boolean;
  videoUrl?: string;
}

interface PlanItem {
  name: string;
  price: string;
  oldPrice: string;
  period: string;
}

const LESSON_1_URL =
  "https://pub-88db1ad55fc24b76aeb365a42bb9ba8b.r2.dev/km_20261228_1080p_30f_20261229_031011.mp4";

const BG_IMAGES = [
  "/bg-5.jpg",
  "/bg-2.jpg",
  "/bg-1.jpg",
  "/bg-4.jpg",
  "/bg-3.jpg",
];

const PLAN_3_MONTHS: PlanItem = {
  name: "3 Сарын гишүүнчлэлийн эрх",
  price: "49,900₮",
  oldPrice: "79,900₮",
  period: "3 сар",
};

const PLAN_1_YEAR: PlanItem = {
  name: "1 Жилийн гишүүнчлэлийн эрх",
  price: "149,900₮",
  oldPrice: "239,900₮",
  period: "1 жил",
};

export default function HomePage() {
  const [hasActiveSub, setHasActiveSub] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: sub } = await supabase
        .from("subscriptions")
        .select("expires_at")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (sub?.expires_at && new Date(sub.expires_at) > new Date()) {
        setHasActiveSub(true);
      }
    });
  }, []);

  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);

  const [videoModal, setVideoModal] = useState<{
    badge: string;
    title: string;
    src: string;
  } | null>(null);

  const [activeCategory, setActiveCategory] = useState("Бүгд");
  const [bgIndex, setBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % BG_IMAGES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, []);

  const beginnerLessons: BeginnerLesson[] = [
    {
      number: 1,
      title: "Аккордын суурь: Анхны аккордууд ба зөв барилт",
      duration: "09:40",
      summary:
        "Үнэгүй нээлттэй хичээл. Аккорд хэрхэн унших, хурууны дугаарлалт ба цэвэр дуугаралт гаргах.",
      isFree: true,
      videoUrl: LESSON_1_URL,
    },
    {
      number: 2,
      title: "Em ба Am аккордууд + эхний шилжилт",
      duration: "11:15",
      summary: "Хамгийн суурь минор аккордуудыг гарт суулгаж, түгдрэлгүй солих.",
      isFree: false,
    },
    {
      number: 3,
      title: "C ба G аккорд + 4/4 хэмнэлийн суурь",
      duration: "12:30",
      summary: "Дуунуудад хамгийн их таардаг аккордуудыг цэвэр дарах техник.",
      isFree: false,
    },
    {
      number: 4,
      title: "D, Dm ба E мажор аккордууд",
      duration: "13:05",
      summary: "Аккордын өнгө ялгах ба зүүн гарын ачааллыг зөв хуваарилах.",
      isFree: false,
    },
    {
      number: 5,
      title: "Аккорд хооронд хурдан шилжих дасгал",
      duration: "14:20",
      summary: "Тэнхлэгийн хуруу ба урьдчилан бэлтгэх аргаар шилжилтийг хурдасгах.",
      isFree: false,
    },
    {
      number: 6,
      title: "F аккордын хялбар хувилбар (Баррегүй)",
      duration: "12:50",
      summary: "Эхлэн суралцагчдад зориулсан цэвэр дуугарах F аккордын хувилбар.",
      isFree: false,
    },
    {
      number: 7,
      title: "7-т ба Sus аккордууд: Дууг гоё болгох нь",
      duration: "15:10",
      summary: "Энгийн аккордыг амьдруулах нэмэлт аккордын чимэглэлүүд.",
      isFree: false,
    },
    {
      number: 8,
      title: "Аккорд ба баруун гарын цохилтын уялдаа",
      duration: "13:45",
      summary: "Аккорд солигдох мөчид хэмнэл таслахгүй цохих дасгал.",
      isFree: false,
    },
    {
      number: 9,
      title: "Капо ашиглан аккордыг өөр өнгөнд шилжүүлэх",
      duration: "16:00",
      summary: "Өөрийн хоолойд тохируулан нэг аккордын хэвээр олон дуу тоглох.",
      isFree: false,
    },
    {
      number: 10,
      title: "Аккордын прогрессээр дуу бүтнээр нь тоглох",
      duration: "18:25",
      summary: "Өмнөх 9 хичээлийн аккордуудыг нэгтгэж анхны дуугаа дуустал тоглох.",
      isFree: false,
    },
  ];

  const learningSteps = [
    {
      step: "01",
      title: "1-р хичээлээр эхэл (Үнэгүй)",
      desc: "Аккордын суурь ойлголт, хурууны зөв байрлалыг үнэгүй видео хичээлээр шууд үзэж туршина.",
    },
    {
      step: "02",
      title: "2–10-р аккорд ба шилжилт",
      desc: "Алхам алхмаар задалсан видео, дагаж тоглох аккорд болон дасгалаар гарт хурдан суулгана.",
    },
    {
      step: "03",
      title: "Дуртай дуугаа бүтнээр нь",
      desc: "Аккордын шилжилт, хэмнэл барьж сурсны дараа олон дууг түгдрэлгүй тоглож сурна.",
    },
  ];

  const videoGuides = [
    {
      badge: "ВИДЕО ЗӨВЛӨМЖ • #1",
      title: "Гитар авахад юу анхаарах вэ?",
      summary:
        "Биеийн хэмжээ, утасны өндөр (action), гриф тэгш эсэх болон хөг тогтоолтыг хэрхэн шалгах тухай видео зөвлөгөө.",
      duration: "Видео хичээл",
      thumb: "/bg-5.jpg",
      videoSrc: "/intro-1.mp4",
    },
    {
      badge: "ВИДЕО ЗӨВЛӨМЖ • #2",
      title: "Хаанаас хямд / боломжийн үнээр авах вэ?",
      summary:
        "Урамшууллын багц, баталгаатай хуучин гитар шалгах арга болон илүү зардал гаргалгүй эхлэх зөвлөмж.",
      duration: "Видео хичээл",
      thumb: "/bg-1.jpg",
      videoSrc: "/studio-tour.mp4",
    },
    {
      badge: "ВИДЕО ЗӨВЛӨМЖ • #3",
      title: "Гитараа хэрхэн засварлаж, арчлах вэ?",
      summary:
        "Өвлийн хуурай агаар, чийгшил, утас арчилгаа болон тохиргоо/засварыг зөв хийх видео гарын авлага.",
      duration: "Видео хичээл",
      thumb: "/bg-4.jpg",
      videoSrc: "/intro-1.mp4",
    },
  ];

  const courses = [
    {
      category: "Анхан шат",
      badge: "1-р хичээл үнэгүй • 10 хичээл",
      title: "Аккордын суурь ба Анхны 5 дуу",
      lessonsCount: "10 видео хичээл",
      duration: "3 цаг 20 мин",
      desc: "Аккордын суурь, хурууны байрлал, шилжилт болон үндсэн аккордуудыг хялбар сурах 10 хичээлийн хөтөлбөр.",
      videoSrc: LESSON_1_URL,
      targetHref: "#beginner-10-lessons",
    },
    {
      category: "Хэмнэл & Цохилт",
      badge: "Видео хичээл",
      title: "Баруун гарын техник ба Чөлөөт цохилт",
      lessonsCount: "15 видео хичээл",
      duration: "4 цаг 10 мин",
      desc: "Ямар ч дууны хэмнэлийг мэдэрч цохих, хэмнэлийн тогтвортой байдал болон хурд нэмэх видео ангиуд.",
      videoSrc: "/studio-tour.mp4",
    },
    {
      category: "Дунд шат",
      badge: "Видео хичээл",
      title: "Барре аккорд ба Гриф чөлөөлөх",
      lessonsCount: "10 видео хичээл",
      duration: "2 цаг 45 мин",
      desc: "Барре аккордыг зөв техникээр дарж сурах, гриф дээрх нот ба байрлалуудыг уялдуулах видео хичээл.",
      videoSrc: "/intro-1.mp4",
    },
    {
      category: "Fingerstyle",
      badge: "Видео хичээл",
      title: "Fingerstyle: Ая ба Басс хослуулах",
      lessonsCount: "14 видео хичээл",
      duration: "5 цаг 00 мин",
      desc: "Хуруугаар ая болон бассыг зэрэг тоглох, цэвэр өнгө гаргах ахисан түвшний видео хөтөлбөр.",
      videoSrc: "/studio-tour.mp4",
    },
  ];

  const filteredCourses =
    activeCategory === "Бүгд"
      ? courses
      : courses.filter((c) => c.category === activeCategory);

  const openBeginnerLesson = (lesson: BeginnerLesson) => {
    if ((lesson.isFree || hasActiveSub) && lesson.videoUrl) {
      setVideoModal({
        badge: `АНХАН ШАТ • ${lesson.number}-Р ХИЧЭЭЛ${
          lesson.isFree ? " (ҮНЭГҮЙ)" : " (ЭРХ НЭЭГДСЭН)"
        }`,
        title: `${lesson.number}. ${lesson.title}`,
        src: lesson.videoUrl,
      });
      return;
    }

    setSelectedPlan({
      ...PLAN_3_MONTHS,
      name: "3 Сарын гишүүнчлэлийн эрх (2–10-р хичээл нээгдэнэ)",
    });
  };

  return (
    <div className="min-h-screen bg-[#111111] text-stone-100 selection:bg-amber-500 selection:text-stone-950 pb-20 sm:pb-0">
      {/* Дээд навигаци */}
      <header className="border-b border-white/10 bg-[#111111]/95 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3 shrink-0">
            <img
              src="/bless-logo.png"
              alt="Bless Гитар Сургалтын Төв"
              className="w-10 h-10 rounded-lg object-cover border border-amber-400/30"
            />
            <div className="leading-tight">
              <div className="text-base sm:text-lg font-bold tracking-tight text-white">
                Bless
              </div>
              <div className="text-[10px] tracking-wider uppercase text-amber-400 hidden sm:block">
                Гитар сургалтын төв
              </div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-300">
            <a href="#beginner-10-lessons" className="hover:text-amber-400 transition">
              10 хичээл
            </a>
            <a href="#video-guides" className="hover:text-amber-400 transition">
              Видео зөвлөмж
            </a>
            <a href="#courses" className="hover:text-amber-400 transition">
              Видео хичээл
            </a>
            <a href="#pricing" className="hover:text-amber-400 transition">
              Багц &amp; Хямдрал
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <AuthNavButton />
            <button
              type="button"
              onClick={() => setSelectedPlan(PLAN_3_MONTHS)}
              className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl transition whitespace-nowrap cursor-pointer"
            >
              Хямдралтай эрх авах
            </button>
          </div>
        </div>
      </header>

      {/* Нүүр хэсэг */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {BG_IMAGES.map((src, idx) => (
            <div
              key={src}
              className={`absolute inset-0 w-full h-full bg-cover bg-center animate-slow-studio studio-media-tone transition-opacity duration-[2000ms] ease-in-out ${
                idx === bgIndex ? "opacity-60" : "opacity-0"
              }`}
              style={{ backgroundImage: `url('${src}')` }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/90 via-[#111111]/60 to-[#111111]/55" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/30 via-transparent to-[#111111]" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Зүүн тал */}
            <div className="lg:col-span-7 text-center lg:text-left pt-1">
              <div className="inline-flex items-center gap-2 bg-[#181818]/90 border border-amber-400/30 px-3 py-1 rounded-full text-[11px] font-medium text-amber-300 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                1-р хичээл үнэгүй • 10 алхамт хөтөлбөр
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.14] text-white">
                Эхний аккордоо өнөөдөр дарж,{" "}
                <span className="text-amber-400">дуртай дуугаа</span> өөрөө тогло
              </h1>

              <p className="mt-3.5 text-stone-200 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Төөрдөг будилаангүй 10 хичээлийн дарааллаар явж, эхний видеог шууд үнэгүй үзээд үлдсэн хэсгийг нь эрхээрээ нээгээрэй.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <a
                  href="#beginner-10-lessons"
                  className="w-full sm:w-auto text-center bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-6 py-3 rounded-xl text-sm transition"
                >
                  Үнэгүй хичээлээр эхлэх
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(PLAN_3_MONTHS)}
                  className="w-full sm:w-auto text-center bg-[#181818]/90 hover:bg-[#222222] border border-white/15 text-white font-semibold px-6 py-3 rounded-xl text-sm transition cursor-pointer"
                >
                  Хямдралтай багц харах
                </button>
              </div>

              <div className="mt-7 pt-5 border-t border-white/10 grid grid-cols-3 gap-2.5 sm:gap-3 max-w-md mx-auto lg:mx-0 text-center lg:text-left">
                <div className="bg-[#161616]/75 border border-white/10 rounded-xl px-2.5 sm:px-3 py-2.5">
                  <div className="text-sm sm:text-lg font-extrabold text-white leading-none">
                    10 хичээл
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-stone-400 mt-1">
                    Дараалсан бүтэц
                  </div>
                </div>
                <div className="bg-[#161616]/75 border border-white/10 rounded-xl px-2.5 sm:px-3 py-2.5">
                  <div className="text-sm sm:text-lg font-extrabold text-amber-400 leading-none">
                    #1 FREE
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-stone-400 mt-1">
                    Суурь аккорд
                  </div>
                </div>
                <div className="bg-[#161616]/75 border border-white/10 rounded-xl px-2.5 sm:px-3 py-2.5">
                  <div className="text-sm sm:text-lg font-extrabold text-white leading-none">
                    3 сар / 1 жил
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-stone-400 mt-1">
                    Хямдарсан эрх
                  </div>
                </div>
              </div>
            </div>

            {/* Баруун тал */}
            <div className="lg:col-span-5 max-w-md w-full mx-auto space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-300">
                  Танилцуулга &amp; эхлэл
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(PLAN_1_YEAR)}
                  className="inline-flex items-center gap-2 -rotate-1 hover:rotate-0 transition bg-amber-400 text-stone-950 rounded-lg px-3 py-1.5 shadow-md text-[11px] font-extrabold cursor-pointer"
                >
                  <span>3 сар 49,900₮</span>
                  <span className="opacity-50">•</span>
                  <span>1 жил 149,900₮</span>
                </button>
              </div>

              <IntroVideoCard
                introVideoUrl="https://pub-88db1ad55fc24b76aeb365a42bb9ba8b.r2.dev/km_20261224_1440p_60f_20261224_153258.mp4"
                lesson1VideoUrl={LESSON_1_URL}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Анхан шатны 10 хичээл */}
      <section
        id="beginner-10-lessons"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-b border-white/10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">
              Сургалтын дараалал
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1">
              Анхан шатны 10 хичээл
            </h2>
            <p className="text-stone-400 text-sm sm:text-base mt-2 max-w-2xl">
              1-р хичээл (Аккордын суурь) үнэгүй нээлттэй. 2–10-р хичээлийг үзэхийн тулд гишүүнчлэлийн эрх идэвхжүүлнэ.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPlan(PLAN_3_MONTHS)}
            className="text-xs sm:text-sm font-bold text-amber-400 hover:text-amber-300 whitespace-nowrap cursor-pointer"
          >
            Бүх 10 хичээлийн эрх авах →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {beginnerLessons.map((lesson) => {
            const isUnlocked = lesson.isFree || hasActiveSub;
            return (
              <button
                key={lesson.number}
                type="button"
                onClick={() => openBeginnerLesson(lesson)}
                className={`group text-left rounded-xl p-5 border transition flex items-start justify-between gap-4 cursor-pointer ${
                  isUnlocked
                    ? "bg-[#1b1914] border-amber-400/60 hover:border-amber-400"
                    : "bg-[#171717] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-lg shrink-0 flex items-center justify-center font-extrabold text-sm ${
                      isUnlocked
                        ? "bg-amber-500 text-stone-950"
                        : "bg-white/5 text-stone-300 border border-white/10"
                    }`}
                  >
                    {String(lesson.number).padStart(2, "0")}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-stone-400">
                        Хичээл {lesson.number} • {lesson.duration}
                      </span>
                      {lesson.isFree ? (
                        <span className="text-[11px] font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded">
                          ҮНЭГҮЙ • НЭЭЛТТЭЙ
                        </span>
                      ) : hasActiveSub ? (
                        <span className="text-[11px] font-extrabold bg-amber-500/15 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded">
                          ЭРХ НЭЭГДСЭН
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold bg-white/5 text-stone-300 border border-white/10 px-2 py-0.5 rounded">
                          🔒 Төлбөртэй
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-white mt-1 group-hover:text-amber-300 transition">
                      {lesson.title}
                    </h3>
                    <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                      {lesson.summary}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 self-center text-xs font-bold">
                  {isUnlocked ? (
                    <span className="text-amber-400">▶ Үзэх</span>
                  ) : (
                    <span className="text-stone-400 group-hover:text-amber-400 transition">
                      Эрх авах →
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3 алхмын сурах замнал */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {learningSteps.map((item) => (
            <div
              key={item.step}
              className="bg-[#171717] border border-white/10 rounded-xl p-6"
            >
              <div className="text-xs font-extrabold tracking-widest text-amber-400">
                АЛХАМ {item.step}
              </div>
              <h2 className="text-lg font-bold text-white mt-2">{item.title}</h2>
              <p className="text-sm text-stone-400 mt-2 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Видео зөвлөмжүүд */}
      <section
        id="video-guides"
        className="border-y border-white/10 bg-[#141414] py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">
              Видео гарын авлага &amp; Зөвлөмж
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1">
              Гитар сонгох, хямд авах ба арчлах видео зөвлөмжүүд
            </h2>
            <p className="text-stone-400 text-sm sm:text-base mt-2 max-w-2xl">
              Эдгээр зөвлөмжүүдийг тус тусад нь видео бичлэгээр бэлтгэн оруулна. Дараад жишээ бичлэгийг нээж үзэж болно.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {videoGuides.map((guide) => (
              <div
                key={guide.title}
                className="bg-[#181818] border border-white/10 hover:border-amber-400/40 rounded-xl overflow-hidden flex flex-col justify-between transition"
              >
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setVideoModal({
                        badge: guide.badge,
                        title: guide.title,
                        src: guide.videoSrc,
                      })
                    }
                    className="group relative block w-full aspect-video bg-stone-900 overflow-hidden cursor-pointer text-left"
                  >
                    <img
                      src={guide.thumb}
                      alt={guide.title}
                      className="w-full h-full object-cover studio-media-tone group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <span className="absolute top-2.5 left-2.5 bg-amber-500 text-stone-950 text-[10px] font-extrabold px-2.5 py-0.5 rounded-md">
                      {guide.badge}
                    </span>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-amber-500/95 group-hover:bg-amber-400 text-stone-950 flex items-center justify-center font-black shadow-lg transition">
                        ▶
                      </div>
                    </div>
                  </button>

                  <div className="p-5">
                    <h3 className="text-lg font-bold text-white">{guide.title}</h3>
                    <p className="text-xs sm:text-sm text-stone-400 mt-2 leading-relaxed">
                      {guide.summary}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs">
                  <span className="text-stone-400">🎬 {guide.duration}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setVideoModal({
                        badge: guide.badge,
                        title: guide.title,
                        src: guide.videoSrc,
                      })
                    }
                    className="font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    Видео үзэх →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Сургалтын видео хөтөлбөрүүд */}
      <section id="courses" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">
              Видео хөтөлбөрийн сан
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1">
              Түвшин бүрд тохирсон видео хичээлүүд
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {["Бүгд", "Анхан шат", "Хэмнэл & Цохилт", "Дунд шат", "Fingerstyle"].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                    activeCategory === cat
                      ? "bg-amber-500 text-stone-950 font-bold"
                      : "bg-[#171717] text-stone-300 hover:bg-[#222222] border border-white/10"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course.title}
              className="bg-[#171717] hover:bg-[#1b1b1b] border border-white/10 hover:border-amber-400/40 rounded-xl p-6 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold text-amber-400">
                    {course.category}
                  </span>
                  <span className="text-[11px] bg-white/5 text-stone-300 border border-white/10 px-2.5 py-0.5 rounded-md">
                    {course.badge}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white">{course.title}</h3>
                <p className="text-stone-400 text-sm mt-2.5 leading-relaxed">
                  {course.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-stone-400">
                <div className="flex items-center gap-4">
                  <span>🎬 {course.lessonsCount}</span>
                  <span>⏱ {course.duration}</span>
                </div>
                {course.targetHref ? (
                  <a
                    href={course.targetHref}
                    className="font-bold text-amber-400 hover:text-amber-300"
                  >
                    10 хичээл харах →
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setVideoModal({
                        badge: `${course.category} • ВИДЕО ХИЧЭЭЛ`,
                        title: course.title,
                        src: course.videoSrc,
                      })
                    }
                    className="font-bold text-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    ▶ Видео үзэх
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Сургалтын төвийн орчин ба бичлэгүүд */}
      <section
        id="studio-gallery"
        className="border-y border-white/10 bg-[#141414] py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">
              Bless Студи &amp; Танхим
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Сургалтын төвийн орчин
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#181818] border border-white/10 rounded-xl p-4">
              <div className="aspect-video rounded-lg overflow-hidden bg-stone-950">
                <video
                  src="/studio-tour.mp4"
                  controls
                  playsInline
                  preload="none"
                  className="w-full h-full object-cover studio-media-tone"
                />
              </div>
              <div className="mt-3 text-sm font-semibold text-stone-200">
                Танхимын орчин ба сургалтын явц
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <img
                src="/bg-2.jpg"
                alt="Суралцагчид гитар тоглож буй нь"
                className="w-full h-full min-h-[160px] object-cover rounded-xl border border-white/10 studio-media-tone"
              />
              <img
                src="/bg-5.jpg"
                alt="Bless сургалтын гитарууд"
                className="w-full h-full min-h-[160px] object-cover rounded-xl border border-white/10 studio-media-tone"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Үнийн санал: 3 сарын ба 1 жилийн хямдарсан багц */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">
            Гишүүнчлэлийн хямдрал
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
            Өөрт тохирох эрхээ сонгоорой
          </h2>
          <p className="text-stone-400 mt-2 text-sm sm:text-base">
            Бүх видео хичээлд хязгааргүй нэвтрэх эрх. 1-р аккордын хичээл үнэгүй үзэх боломжтой.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {/* 3 сарын эрх */}
          <div className="bg-[#171717] border border-white/12 rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold text-white">3 Сарын эрх</h3>
                <span className="text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-md">
                  Хямдарсан
                </span>
              </div>
              <p className="text-stone-400 text-sm mt-1">
                90 хоногийн турш суурь болон дууны видео хичээлүүдийг тухтай үзэх эрх
              </p>

              <div className="mt-6 flex items-baseline gap-2.5">
                <span className="text-4xl sm:text-5xl font-black text-amber-400 tracking-tight">
                  49,900₮
                </span>
                <span className="text-xs text-stone-500 line-through">
                  79,900₮
                </span>
                <span className="text-xs text-stone-400">/ 3 сар</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-stone-300">
                <li className="flex items-center gap-2.5">
                  <span className="text-amber-400">✓</span> Анхан шатны 10 хичээл бүрэн нээгдэнэ
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-amber-400">✓</span> Дууны аккорд, таб материал
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-amber-400">✓</span> Утас болон компьютерээс үзэх
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setSelectedPlan(PLAN_3_MONTHS)}
              className="mt-8 w-full bg-[#242424] hover:bg-[#2e2e2e] border border-white/10 text-white font-bold py-3.5 rounded-xl transition cursor-pointer"
            >
              3 сарын эрх авах • 49,900₮
            </button>
          </div>

          {/* 1 жилийн эрх */}
          <div className="bg-[#1b1812] border border-amber-400/50 rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold text-white">1 Жилийн эрх</h3>
                <span className="text-xs font-bold bg-amber-500 text-stone-950 px-2.5 py-0.5 rounded-md">
                  Хамгийн ашигтай
                </span>
              </div>
              <p className="text-stone-400 text-sm mt-1">
                365 хоногийн турш бүх хичээл, шинэ нэмэгдэх видеонуудад бүрэн нэвтрэх эрх
              </p>

              <div className="mt-6 flex items-baseline gap-2.5">
                <span className="text-4xl sm:text-5xl font-black text-amber-400 tracking-tight">
                  149,900₮
                </span>
                <span className="text-xs text-stone-500 line-through">
                  239,900₮
                </span>
                <span className="text-xs text-stone-400">/ 1 жил</span>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-stone-300">
                <li className="flex items-center gap-2.5">
                  <span className="text-amber-400">✓</span> Анхан, дунд шат болон Fingerstyle хичээлүүд
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-amber-400">✓</span> Шинэ нэмэгдэх бүх видео хичээл
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-amber-400">✓</span> Утас болон компьютерээс үзэх
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setSelectedPlan(PLAN_1_YEAR)}
              className="mt-8 w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold py-3.5 rounded-xl transition cursor-pointer"
            >
              1 жилийн эрх авах • 149,900₮
            </button>
          </div>
        </div>
      </section>

      {/* Төлбөрийн модал */}
      {selectedPlan && (
        <PaymentModal
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
        />
      )}

      {/* Видео үзэх модал */}
      {videoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setVideoModal(null)}
        >
          <div
            className="bg-[#181818] border border-white/15 rounded-2xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
              <div>
                <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                  {videoModal.badge}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                  {videoModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoModal(null)}
                className="text-stone-400 hover:text-white text-xl leading-none px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="aspect-video bg-black">
              <video
                src={videoModal.src}
                controls
                autoPlay
                playsInline
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}

      <SupportChatWidget />
    </div>
  );
}