import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dices, Crown, Swords, Diamond } from "lucide-react";

export default function LearningSection() {
  const lessons = [
    {
      id: 'basic-rules',
      title: 'Үндсэн дүрмүүд',
      description: 'Шатрын үндсэн дүрм, фигурүүдийн нүүдэл',
      icon: Swords,
      difficulty: 'Анхан шат',
      color: 'green'
    },
    {
      id: 'opening',
      title: 'Ачлалт',
      description: 'Тоглолтыг хэрхэн эхлэх вэ',
      icon: Crown,
      difficulty: 'Дунд зэрэг',
      color: 'yellow'
    },
    {
      id: 'tactics',
      title: 'Тактик',
      description: 'Бяцгалт, хавчлага, материал ялах',
      icon: Dices,
      difficulty: 'Дунд зэрэг',
      color: 'yellow'
    },
    {
      id: 'endgame',
      title: 'Эндгэйм',
      description: 'Тоглолтын төгсгөлийн техник',
      icon: Diamond,
      difficulty: 'Ахисан',
      color: 'red'
    }
  ];

  const getLessonContent = (lessonId: string) => {
    const contents = {
      'basic-rules': 'Шатрын самбар 8x8 нүд бөгөөд 64 нүдтэй. Фигурүүд:\n• Хүү - урагш 1 нүд, эхний нүүдэлдээ 2 нүд\n• Туг - зөв болон баруун тийш\n• Офицер - диагональ тийш\n• Хүү - Туг + Офицерийн хослол\n• Хаан - бүх чиглэлд 1 нүд\n• Морь - L хэлбэрээр',
      'opening': 'Тоглолтын эхэнд:\n1. Төв нүднүүдийг хяналтандаа авах\n2. Фигурүүдээ хөгжүүлэх\n3. Хааныг аюулгүй газар нууцлах\n4. Офицер, морьдоо нүүлгэх\n\nАлдартай ачлалтууд:\n• Ruy Lopez (1.e4 e5 2.Nf3 Nc6 3.Bb5)\n• Italian Game (1.e4 e5 2.Nf3 Nc6 3.Bc4)',
      'tactics': 'Тактикийн үндсэн загварууд:\n• Бяцгалт - Хаанд заналхийлэх\n• Хавчлага - Хоёр фигурыг нэг зэрэг довтлох\n• Хавчуурга - Фигурыг хөдөлгөхөд илүү үнэ цэнэтэй фигур нээгдэх\n• Дабхар довтолгоо\n• Патын байрлал',
      'endgame': 'Эндгэймийн үндсэн зарчим:\n• Хааныг идэвхжүүлэх\n• Хүүг дэвшүүлэх\n• Материалын давуу тал олох\n\nҮндсэн эндгэймүүд:\n• Хүү + Хаан vs Хаан\n• Туг + Хаан vs Хаан\n• Хүү + Туг vs Туг'
    };
    return contents[lessonId as keyof typeof contents] || 'Контент бэлтгэгдэж байна...';
  };

  const getDifficultyBadge = (difficulty: string, color: string) => {
    const colorClasses = {
      green: 'bg-green-100 text-green-800',
      yellow: 'bg-yellow-100 text-yellow-800',
      red: 'bg-red-100 text-red-800'
    };
    
    return (
      <Badge className={colorClasses[color as keyof typeof colorClasses]}>
        {difficulty}
      </Badge>
    );
  };

  return (
    <section id="learn" className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Шатрын Сургалт</h2>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {lessons.map((lesson) => {
          const Icon = lesson.icon;
          return (
            <Card key={lesson.id} className="hover:shadow-md transition-shadow" data-testid={`lesson-card-${lesson.id}`}>
              <CardContent className="p-6">
                <div className={`${
                  lesson.color === 'green' ? 'bg-green-100' :
                  lesson.color === 'yellow' ? 'bg-yellow-100' :
                  'bg-red-100'
                } w-12 h-12 rounded-full flex items-center justify-center mb-4`}>
                  <Icon className={`h-6 w-6 ${
                    lesson.color === 'green' ? 'text-green-600' :
                    lesson.color === 'yellow' ? 'text-yellow-600' :
                    'text-red-600'
                  }`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid={`lesson-title-${lesson.id}`}>
                  {lesson.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4" data-testid={`lesson-description-${lesson.id}`}>
                  {lesson.description}
                </p>
                <div className="flex justify-between items-center">
                  {getDifficultyBadge(lesson.difficulty, lesson.color)}
                  <Button 
                    variant="ghost" 
                    className="text-blue-600 hover:text-blue-700 font-medium p-0"
                    onClick={() => {
                      // Create a mini lesson content
                      alert(`${lesson.title}:\n\n${getLessonContent(lesson.id)}`);
                    }}
                    data-testid={`button-learn-${lesson.id}`}
                  >
                    Сурах →
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
