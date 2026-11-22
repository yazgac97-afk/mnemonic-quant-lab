/** Visual identity per module: icon, accent colour and tagline. */
import {
  LayoutDashboard, GraduationCap, Brain, Calculator, Sigma, Library, Swords, FlaskConical, Sparkles, Repeat2, Activity, Settings2, type LucideIcon,
} from 'lucide-react';
import { L } from '../i18n/core';

export type ModuleId = 'dashboard' | 'academy' | 'memory' | 'math' | 'advmath' | 'vault' | 'arena' | 'lab' | 'coach' | 'srs' | 'analytics' | 'settings';

export interface ModuleIdentity {
  icon: LucideIcon;
  accent: string;
  label: L;
  short: L;
  tagline: L;
}

export const MODULES: Record<ModuleId, ModuleIdentity> = {
  dashboard: { icon: LayoutDashboard, accent: '#4fc3d9', label: L('Dashboard', 'Panel'), short: L('Home', 'Ana'), tagline: L('Your training at a glance', 'Antrenmanınıza genel bakış') },
  academy: { icon: GraduationCap, accent: '#a594ff', label: L('Memory Academy', 'Hafıza Akademisi'), short: L('Academy', 'Akademi'), tagline: L('Learn the technique before you are tested on it', 'Test edilmeden önce tekniği öğrenin') },
  memory: { icon: Brain, accent: '#4fd1c5', label: L('Memory Gym', 'Hafıza Spor Salonu'), short: L('Memory', 'Hafıza'), tagline: L('Procedural memory drills with adaptive difficulty', 'Uyarlanabilir zorlukta prosedürel hafıza alıştırmaları') },
  math: { icon: Calculator, accent: '#e8b04f', label: L('Quick Math Gym', 'Hızlı Matematik'), short: L('Math', 'Matematik'), tagline: L('Faster methods, verified answers', 'Daha hızlı yöntemler, doğrulanmış cevaplar') },
  advmath: { icon: Sigma, accent: '#7ea6ff', label: L('Advanced Mathematics', 'İleri Matematik'), short: L('Adv. Math', 'İleri Mat.'), tagline: L('Intuition, derivation, visualisation, practice', 'Sezgi, türetme, görselleştirme, pratik') },
  vault: { icon: Library, accent: '#d6b46d', label: L('Formula Vault', 'Formül Kasası'), short: L('Vault', 'Kasa'), tagline: L('Every formula with derivation, shortcut and recall', 'Her formül türetme, kısayol ve hatırlama ile') },
  arena: { icon: Swords, accent: '#f07f6e', label: L('Trading Interview Arena', 'Trading Mülakat Arenası'), short: L('Arena', 'Arena'), tagline: L('Quote, price and reason under pressure', 'Baskı altında kote et, fiyatla, akıl yürüt') },
  lab: { icon: FlaskConical, accent: '#63c98f', label: L('Trading & Derivatives Lab', 'Trading ve Türev Lab'), short: L('Lab', 'Lab'), tagline: L('Desk calculations with explicit conventions', 'Açık konvansiyonlarla masa hesapları') },
  coach: { icon: Sparkles, accent: '#e08ee0', label: L('AI Cognitive Coach', 'Yapay Zekâ Koçu'), short: L('Coach', 'Koç'), tagline: L('Personal tutoring with engine-verified numbers', 'Motorla doğrulanmış sayılarla kişisel eğitmen') },
  srs: { icon: Repeat2, accent: '#46c9a8', label: L('Spaced Repetition', 'Aralıklı Tekrar'), short: L('Review', 'Tekrar'), tagline: L('Review just before you would forget', 'Unutmak üzereyken tekrar edin') },
  analytics: { icon: Activity, accent: '#5ea9ff', label: L('Performance Analytics', 'Performans Analitiği'), short: L('Stats', 'Analiz'), tagline: L('Only statistics your own data supports', 'Yalnızca kendi verinizin desteklediği istatistikler') },
  settings: { icon: Settings2, accent: '#9aa4b0', label: L('Settings', 'Ayarlar'), short: L('Settings', 'Ayarlar'), tagline: L('Language, appearance, data and integrations', 'Dil, görünüm, veri ve entegrasyonlar') },
};
