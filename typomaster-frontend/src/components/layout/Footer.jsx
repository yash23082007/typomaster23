/**
 * TypoMaster - Footer
 * 
 * Simple, clean footer with brand and social links.
 */

import { Keyboard, Github, Linkedin, Instagram, Mail, Heart } from 'lucide-react'

const socials = [
  { icon: Github, href: 'https://github.com/yash23082007', label: 'GitHub' },
  { icon: Linkedin, href: 'https://linkedin.com/in/yash-vijay-b0a75937a', label: 'LinkedIn' },
  { icon: Instagram, href: 'https://instagram.com/yash_vj23', label: 'Instagram' },
  { icon: Mail, href: 'mailto:ktanayash@gmail.com', label: 'Email' },
]

export default function Footer() {
  return (
    <footer className="border-t" style={{ borderColor: 'var(--border-light)' }}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-dark-400 text-sm">
            <Keyboard className="w-3.5 h-3.5 text-dark-300" />
            <span className="font-medium text-dark-500">TypoMaster</span>
            <span className="text-dark-300">·</span>
            <span>© {new Date().getFullYear()}</span>
            <span className="text-dark-300">·</span>
            <span className="flex items-center gap-1">
              Made with <Heart className="w-3 h-3 text-red-400 fill-red-400" /> by Yash Vijay
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target={social.href.startsWith('mailto') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="w-8 h-8 flex items-center justify-center rounded-md text-dark-400 hover:text-dark-600 hover:bg-dark-100/30 transition-colors duration-150"
                aria-label={social.label}
                title={social.label}
              >
                <social.icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
