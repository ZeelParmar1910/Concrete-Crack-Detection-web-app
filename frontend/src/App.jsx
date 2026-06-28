import Nav from './components/Nav'
import Hero from './components/Hero'
import Demo from './components/Demo'
import ModelStats from './components/ModelStats'
import Dataset from './components/Dataset'
import About from './components/About'
import Footer from './components/Footer'

export default function App() {
  return (
    <div className="min-h-screen bg-bg">
      <Nav />
      <main>
        <Hero />
        <Demo />
        {/* <ModelStats /> */}
        <Dataset />
        {/* <About /> */}
      </main>
      <Footer />
    </div>
  )
}
