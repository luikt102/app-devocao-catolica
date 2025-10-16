'use client'

import { useState, useEffect } from 'react'
import { Heart, BookOpen, HandHeart, Users, User, Search, Plus, MessageCircle, Trophy, Calendar, X, Star, Medal, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

interface User {
  name: string
  consecutiveDays: number
  lastLoginDate: string
  achievements: string[]
}

interface Prayer {
  id: string
  title: string
  content: string
  isPersonal?: boolean
}

interface PrayerRequest {
  id: string
  text: string
  author: string
  date: string
}

interface CommunityPost {
  id: string
  author: string
  content: string
  date: string
  likes: number
  comments: string[]
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
}

const DAILY_VERSES = [
  "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito. - João 3:16",
  "Tudo posso naquele que me fortalece. - Filipenses 4:13",
  "O Senhor é o meu pastor; nada me faltará. - Salmos 23:1",
  "Confia no Senhor de todo o teu coração. - Provérbios 3:5",
  "Bem-aventurados os puros de coração, porque verão a Deus. - Mateus 5:8",
  "A paz vos deixo, a minha paz vos dou. - João 14:27",
  "Vinde a mim, todos os que estais cansados e oprimidos. - Mateus 11:28"
]

const TRADITIONAL_PRAYERS: Prayer[] = [
  {
    id: '1',
    title: 'Pai Nosso',
    content: 'Pai nosso que estais nos céus, santificado seja o vosso nome. Venha a nós o vosso reino. Seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje. Perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido. E não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.'
  },
  {
    id: '2',
    title: 'Ave Maria',
    content: 'Ave Maria, cheia de graça, o Senhor é convosco. Bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.'
  },
  {
    id: '3',
    title: 'Santo Anjo',
    content: 'Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, me guarda, me governa e me ilumina. Amém.'
  },
  {
    id: '4',
    title: 'Glória ao Pai',
    content: 'Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre, pelos séculos dos séculos. Amém.'
  }
]

const BIBLE_BOOKS = [
  { name: 'Gênesis', chapters: 50 },
  { name: 'Êxodo', chapters: 40 },
  { name: 'Salmos', chapters: 150 },
  { name: 'Provérbios', chapters: 31 },
  { name: 'Mateus', chapters: 28 },
  { name: 'Marcos', chapters: 16 },
  { name: 'Lucas', chapters: 24 },
  { name: 'João', chapters: 21 },
  { name: 'Atos', chapters: 28 },
  { name: 'Romanos', chapters: 16 }
]

export default function DevotosApp() {
  const [currentTab, setCurrentTab] = useState('inicio')
  const [user, setUser] = useState<User | null>(null)
  const [isFirstTime, setIsFirstTime] = useState(true)
  const [userName, setUserName] = useState('')
  const [prayers, setPrayers] = useState<Prayer[]>(TRADITIONAL_PRAYERS)
  const [newPrayer, setNewPrayer] = useState('')
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([])
  const [newPrayerRequest, setNewPrayerRequest] = useState('')
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([])
  const [newPost, setNewPost] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBook, setSelectedBook] = useState('')
  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: '1', title: 'Primeiro dia de fé', description: 'Bem-vindo à jornada espiritual!', icon: '🕊️', unlocked: false },
    { id: '2', title: '7 dias de oração contínua', description: 'Uma semana de devoção constante', icon: '📿', unlocked: false },
    { id: '3', title: '30 dias de devoção', description: 'Um mês fortalecendo a fé', icon: '👑', unlocked: false },
    { id: '4', title: 'Evangelizador', description: 'Compartilhou o app com outros', icon: '✨', unlocked: false }
  ])

  useEffect(() => {
    const savedUser = localStorage.getItem('devotos-user')
    const savedPrayers = localStorage.getItem('devotos-prayers')
    const savedRequests = localStorage.getItem('devotos-requests')
    const savedPosts = localStorage.getItem('devotos-posts')
    const savedAchievements = localStorage.getItem('devotos-achievements')

    if (savedUser) {
      const userData = JSON.parse(savedUser)
      const today = new Date().toDateString()
      const lastLogin = new Date(userData.lastLoginDate).toDateString()
      
      if (today !== lastLogin) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        
        if (yesterday.toDateString() === lastLogin) {
          userData.consecutiveDays += 1
        } else {
          userData.consecutiveDays = 1
        }
        userData.lastLoginDate = new Date().toISOString()
      }
      
      setUser(userData)
      setIsFirstTime(false)
      checkAchievements(userData)
    }

    if (savedPrayers) {
      setPrayers(JSON.parse(savedPrayers))
    }

    if (savedRequests) {
      setPrayerRequests(JSON.parse(savedRequests))
    }

    if (savedPosts) {
      setCommunityPosts(JSON.parse(savedPosts))
    }

    if (savedAchievements) {
      setAchievements(JSON.parse(savedAchievements))
    }
  }, [])

  const checkAchievements = (userData: User) => {
    setAchievements(prev => prev.map(achievement => {
      if (achievement.id === '1' && userData.consecutiveDays >= 1) {
        return { ...achievement, unlocked: true }
      }
      if (achievement.id === '2' && userData.consecutiveDays >= 7) {
        return { ...achievement, unlocked: true }
      }
      if (achievement.id === '3' && userData.consecutiveDays >= 30) {
        return { ...achievement, unlocked: true }
      }
      return achievement
    }))
  }

  const handleWelcome = () => {
    if (userName.trim()) {
      const newUser: User = {
        name: userName,
        consecutiveDays: 1,
        lastLoginDate: new Date().toISOString(),
        achievements: ['1']
      }
      setUser(newUser)
      setIsFirstTime(false)
      localStorage.setItem('devotos-user', JSON.stringify(newUser))
      checkAchievements(newUser)
    }
  }

  const addPersonalPrayer = () => {
    if (newPrayer.trim()) {
      const prayer: Prayer = {
        id: Date.now().toString(),
        title: 'Oração Pessoal',
        content: newPrayer,
        isPersonal: true
      }
      const updatedPrayers = [...prayers, prayer]
      setPrayers(updatedPrayers)
      localStorage.setItem('devotos-prayers', JSON.stringify(updatedPrayers))
      setNewPrayer('')
    }
  }

  const addPrayerRequest = () => {
    if (newPrayerRequest.trim() && user) {
      const request: PrayerRequest = {
        id: Date.now().toString(),
        text: newPrayerRequest,
        author: user.name,
        date: new Date().toLocaleDateString()
      }
      const updatedRequests = [...prayerRequests, request]
      setPrayerRequests(updatedRequests)
      localStorage.setItem('devotos-requests', JSON.stringify(updatedRequests))
      setNewPrayerRequest('')
    }
  }

  const addCommunityPost = () => {
    if (newPost.trim() && user) {
      const post: CommunityPost = {
        id: Date.now().toString(),
        author: user.name,
        content: newPost,
        date: new Date().toLocaleDateString(),
        likes: 0,
        comments: []
      }
      const updatedPosts = [...communityPosts, post]
      setCommunityPosts(updatedPosts)
      localStorage.setItem('devotos-posts', JSON.stringify(updatedPosts))
      setNewPost('')
    }
  }

  const likePost = (postId: string) => {
    const updatedPosts = communityPosts.map(post =>
      post.id === postId ? { ...post, likes: post.likes + 1 } : post
    )
    setCommunityPosts(updatedPosts)
    localStorage.setItem('devotos-posts', JSON.stringify(updatedPosts))
  }

  const shareApp = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Devotos à Fé Católica',
        text: 'Fortaleça sua fé todos os dias com este app católico!',
        url: window.location.href
      })
    }
    
    // Unlock evangelizer achievement
    setAchievements(prev => prev.map(achievement =>
      achievement.id === '4' ? { ...achievement, unlocked: true } : achievement
    ))
  }

  const getTodayVerse = () => {
    const today = new Date().getDate()
    return DAILY_VERSES[today % DAILY_VERSES.length]
  }

  if (isFirstTime) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/90 backdrop-blur-sm shadow-2xl border-green-200">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto w-20 h-20 mb-4 flex items-center justify-center">
              <img 
                src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/8ce7aa5d-6104-4931-9ec6-db876a73d8df.png" 
                alt="Devotos à Fé Católica" 
                className="w-full h-full object-contain"
              />
            </div>
            <CardTitle className="text-2xl font-serif text-slate-800">Devotos à Fé Católica</CardTitle>
            <p className="text-slate-600 text-sm">Fortaleça sua fé a cada dia</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Como gostaria de ser chamado(a)?
              </label>
              <Input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Digite seu nome"
                className="border-green-200 focus:border-green-400"
              />
            </div>
            <Button 
              onClick={handleWelcome}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg"
              disabled={!userName.trim()}
            >
              Iniciar Jornada de Fé
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-sm border-b border-green-200 sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 flex items-center justify-center">
                <img 
                  src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/8ce7aa5d-6104-4931-9ec6-db876a73d8df.png" 
                  alt="Logo" 
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="font-serif text-lg text-slate-800">Devotos à Fé</h1>
                <p className="text-xs text-slate-600">Olá, {user?.name}!</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={shareApp}
              className="text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              <Share className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto pb-20">
        {currentTab === 'inicio' && (
          <div className="p-4 space-y-6">
            {/* Welcome Message */}
            <Card className="bg-gradient-to-r from-green-100 to-blue-100 border-green-200">
              <CardContent className="p-4 text-center">
                <h2 className="font-serif text-xl text-slate-800 mb-2">
                  Bem-vindo(a), {user?.name}!
                </h2>
                <p className="text-slate-700 text-sm mb-3">
                  Que a sua fé se fortaleça a cada dia.
                </p>
                <div className="flex items-center justify-center space-x-2 text-green-700">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {user?.consecutiveDays}º dia de fé contínua!
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Daily Verse */}
            <Card className="border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800 flex items-center">
                  <Star className="w-5 h-5 text-green-500 mr-2" />
                  Versículo do Dia
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700 italic text-center leading-relaxed">
                  "{getTodayVerse()}"
                </p>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={() => setCurrentTab('oracao')}
                className="h-20 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white flex-col space-y-1"
              >
                <HandHeart className="w-6 h-6" />
                <span className="text-sm">Orar Agora</span>
              </Button>
              <Button
                onClick={() => setCurrentTab('biblia')}
                className="h-20 bg-gradient-to-br from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white flex-col space-y-1"
              >
                <BookOpen className="w-6 h-6" />
                <span className="text-sm">Ler Bíblia</span>
              </Button>
            </div>

            {/* Recent Achievements */}
            {achievements.some(a => a.unlocked) && (
              <Card className="border-green-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-serif text-slate-800 flex items-center">
                    <Trophy className="w-5 h-5 text-green-500 mr-2" />
                    Conquistas Recentes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {achievements.filter(a => a.unlocked).slice(-2).map(achievement => (
                      <div key={achievement.id} className="flex items-center space-x-3 p-2 bg-green-50 rounded-lg">
                        <span className="text-2xl">{achievement.icon}</span>
                        <div>
                          <p className="font-medium text-slate-800 text-sm">{achievement.title}</p>
                          <p className="text-slate-600 text-xs">{achievement.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {currentTab === 'biblia' && (
          <div className="p-4 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Buscar versículos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-green-200 focus:border-green-400"
              />
            </div>

            {/* Daily Highlight */}
            <Card className="bg-gradient-to-r from-blue-100 to-green-100 border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800">Destaque Diário</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-700 italic text-center">
                  "{getTodayVerse()}"
                </p>
              </CardContent>
            </Card>

            {/* Bible Books */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800">Livros da Bíblia</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {BIBLE_BOOKS.map(book => (
                    <Button
                      key={book.name}
                      variant="outline"
                      className="h-12 text-left justify-start border-green-200 hover:bg-green-50"
                      onClick={() => setSelectedBook(book.name)}
                    >
                      <div>
                        <p className="font-medium text-sm">{book.name}</p>
                        <p className="text-xs text-slate-500">{book.chapters} capítulos</p>
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {selectedBook && (
              <Card className="border-blue-200">
                <CardHeader>
                  <CardTitle className="text-lg font-serif text-slate-800">{selectedBook}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 text-center py-8">
                    Aqui você pode ler os capítulos de {selectedBook}.
                    <br />
                    <span className="text-sm italic">
                      (Funcionalidade de leitura completa seria implementada com uma API bíblica)
                    </span>
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {currentTab === 'oracao' && (
          <div className="p-4 space-y-4">
            {/* Traditional Prayers */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800">Orações Tradicionais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {prayers.filter(p => !p.isPersonal).map(prayer => (
                  <Dialog key={prayer.id}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start h-12 border-green-200 hover:bg-green-50"
                      >
                        <HandHeart className="w-4 h-4 mr-2 text-green-600" />
                        {prayer.title}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-sm">
                      <DialogHeader>
                        <DialogTitle className="font-serif text-slate-800">{prayer.title}</DialogTitle>
                      </DialogHeader>
                      <div className="py-4">
                        <p className="text-slate-700 leading-relaxed text-center">
                          {prayer.content}
                        </p>
                      </div>
                    </DialogContent>
                  </Dialog>
                ))}
              </CardContent>
            </Card>

            {/* Personal Prayers */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800">Orações Pessoais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Textarea
                    placeholder="Escreva sua oração pessoal..."
                    value={newPrayer}
                    onChange={(e) => setNewPrayer(e.target.value)}
                    className="border-green-200 focus:border-green-400"
                  />
                  <Button
                    onClick={addPersonalPrayer}
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                    disabled={!newPrayer.trim()}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Oração
                  </Button>
                </div>

                {prayers.filter(p => p.isPersonal).map(prayer => (
                  <div key={prayer.id} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-slate-700 text-sm">{prayer.content}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Prayer Requests */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800">Pedidos de Oração</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Textarea
                    placeholder="Compartilhe seu pedido de oração..."
                    value={newPrayerRequest}
                    onChange={(e) => setNewPrayerRequest(e.target.value)}
                    className="border-green-200 focus:border-green-400"
                  />
                  <Button
                    onClick={addPrayerRequest}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                    disabled={!newPrayerRequest.trim()}
                  >
                    <Heart className="w-4 h-4 mr-2" />
                    Compartilhar Pedido
                  </Button>
                </div>

                <div className="space-y-2">
                  {prayerRequests.map(request => (
                    <div key={request.id} className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-slate-700 text-sm mb-1">{request.text}</p>
                      <div className="flex justify-between items-center text-xs text-slate-500">
                        <span>Por: {request.author}</span>
                        <span>{request.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {currentTab === 'comunidade' && (
          <div className="p-4 space-y-4">
            {/* New Post */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800">Compartilhar Reflexão</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  placeholder="Compartilhe uma reflexão ou testemunho..."
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="border-green-200 focus:border-green-400"
                />
                <Button
                  onClick={addCommunityPost}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                  disabled={!newPost.trim()}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Publicar
                </Button>
              </CardContent>
            </Card>

            {/* Community Posts */}
            <div className="space-y-3">
              {communityPosts.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-600">Seja o primeiro a compartilhar uma reflexão!</p>
                  </CardContent>
                </Card>
              ) : (
                communityPosts.map(post => (
                  <Card key={post.id} className="border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="font-medium text-slate-800 text-sm">{post.author}</span>
                            <span className="text-xs text-slate-500">{post.date}</span>
                          </div>
                          <p className="text-slate-700 text-sm mb-3">{post.content}</p>
                          <div className="flex items-center space-x-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => likePost(post.id)}
                              className="text-slate-600 hover:text-red-600 hover:bg-red-50"
                            >
                              <Heart className="w-4 h-4 mr-1" />
                              {post.likes}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {currentTab === 'perfil' && (
          <div className="p-4 space-y-4">
            {/* User Info */}
            <Card className="bg-gradient-to-r from-green-100 to-blue-100 border-green-200">
              <CardContent className="p-4 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center mx-auto mb-3">
                  <User className="w-8 h-8 text-white" />
                </div>
                <h2 className="font-serif text-xl text-slate-800 mb-1">{user?.name}</h2>
                <div className="flex items-center justify-center space-x-2 text-green-700">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {user?.consecutiveDays} dias de fé contínua
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800 flex items-center">
                  <Medal className="w-5 h-5 text-green-500 mr-2" />
                  Conquistas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {achievements.map(achievement => (
                    <div
                      key={achievement.id}
                      className={`p-3 rounded-lg border text-center ${
                        achievement.unlocked
                          ? 'bg-green-50 border-green-200'
                          : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="text-2xl mb-1">{achievement.icon}</div>
                      <p className="font-medium text-slate-800 text-xs mb-1">{achievement.title}</p>
                      <p className="text-slate-600 text-xs">{achievement.description}</p>
                      {achievement.unlocked && (
                        <Badge className="mt-2 bg-green-600 text-white text-xs">
                          Desbloqueada
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Settings */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-serif text-slate-800">Configurações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start border-green-200 hover:bg-green-50"
                  onClick={() => {
                    const newName = prompt('Digite seu novo nome:', user?.name)
                    if (newName && newName.trim() && user) {
                      const updatedUser = { ...user, name: newName.trim() }
                      setUser(updatedUser)
                      localStorage.setItem('devotos-user', JSON.stringify(updatedUser))
                    }
                  }}
                >
                  Editar Nome
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start border-red-200 hover:bg-red-50 text-red-600"
                  onClick={() => {
                    if (confirm('Tem certeza que deseja sair? Seus dados serão mantidos.')) {
                      setIsFirstTime(true)
                      setUser(null)
                      setCurrentTab('inicio')
                    }
                  }}
                >
                  Sair da Conta
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-green-200 shadow-lg">
        <div className="max-w-md mx-auto px-4">
          <div className="flex justify-around py-2">
            {[
              { id: 'inicio', icon: Heart, label: 'Início' },
              { id: 'biblia', icon: BookOpen, label: 'Bíblia' },
              { id: 'oracao', icon: HandHeart, label: 'Oração' },
              { id: 'comunidade', icon: Users, label: 'Comunidade' },
              { id: 'perfil', icon: User, label: 'Perfil' }
            ].map(tab => (
              <Button
                key={tab.id}
                variant="ghost"
                size="sm"
                onClick={() => setCurrentTab(tab.id)}
                className={`flex-col space-y-1 h-12 px-2 ${
                  currentTab === tab.id
                    ? 'text-green-600 bg-green-50'
                    : 'text-slate-600 hover:text-green-600 hover:bg-green-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="text-xs font-medium">{tab.label}</span>
              </Button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  )
}