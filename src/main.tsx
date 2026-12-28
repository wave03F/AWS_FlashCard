import './index.css'

const container = document.getElementById('root')
if (container === null) {
  throw new Error('Root element #root was not found in index.html')
}

// The sandbox is a self-contained page. Opening it directly loads just React and the sandbox,
// not the course data and pages of the study site (that data is most of the site's code).
const isSandbox = window.location.pathname.replace(/\/+$/, '') === '/sandbox'

if (isSandbox) {
  void import('./bootstrap-sandbox').then((m) => m.mountSandbox(container))
} else {
  void import('./bootstrap-app').then((m) => m.mountApp(container))
}
