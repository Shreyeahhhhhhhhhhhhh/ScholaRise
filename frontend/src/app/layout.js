import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { ConfettiProvider } from '@/context/ConfettiContext';
import { ThemeProvider } from '@/context/ThemeContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Script from 'next/script';
// Import Bootstrap CSS first so custom styles can override
import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';

import { Inter, Outfit } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export const metadata = {
  title: 'ScholaRise | Empowering Students, Funding Futures',
  description: 'Find and apply for scholarships across India with ease.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${outfit.variable} dark-mode`}>
        <ThemeProvider>
          <ConfettiProvider>
            <AuthProvider>
              <NotificationProvider>
                <div id="google_translate_element" style={{ visibility: 'hidden', position: 'absolute', top: '-100px' }}></div>
                <Script id="google-translate-config" strategy="afterInteractive">
                  {`
                    function googleTranslateElementInit() {
                      new window.google.translate.TranslateElement({
                        pageLanguage: 'en', 
                        autoDisplay: false,
                        includedLanguages: 'en,hi,kn,bn,mr,te,ta,gu',
                        layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
                      }, 'google_translate_element');
                    }

                    // Aggressively monitor and remove translation UI artifacts
                    const observer = new MutationObserver(() => {
                      // Hide banners and tooltips
                      const targets = [
                        '.goog-te-banner-frame', 
                        '.skiptranslate', 
                        '[id*="goog-gt-"]',
                        '.goog-tooltip',
                        '.goog-te-balloon-frame'
                      ];
                      
                      targets.forEach(selector => {
                        const elements = document.querySelectorAll(selector);
                        elements.forEach(el => {
                          if (el.style.display !== 'none') {
                            el.style.display = 'none';
                            el.style.visibility = 'hidden';
                          }
                        });
                      });
                      
                      if (document.body.style.top !== '0px') {
                        document.body.style.top = '0px';
                      }
                    });
                    
                    observer.observe(document.documentElement, { childList: true, subtree: true });
                  `}
                </Script>
                <Script src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" strategy="afterInteractive" />
                
                <div className="app-container d-flex flex-column min-vh-100">
                  <Navbar />
                  <main className="flex-grow-1 main-content">{children}</main>
                  <Footer />
                </div>
              </NotificationProvider>
            </AuthProvider>
          </ConfettiProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
