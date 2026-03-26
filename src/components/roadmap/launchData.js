import { Globe, Video, Users, ShoppingBag, Camera, Share2 } from 'lucide-react';

export const LAUNCH_PHASES = [
    {
        id: 'web',
        title: 'Presencia Digital',
        subtitle: 'E-Commerce & SEO',
        icon: Globe,
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/10',
        tasks: [
            { id: 'w1', title: 'Landing Page de Captura', desc: 'Página simple para capturar emails pre-lanzamiento.', status: 'pending' },
            { id: 'w2', title: 'Configuración Shopify', desc: 'Carga de productos, pasarelas de pago y envíos.', status: 'pending' },
            { id: 'w3', title: 'SEO Básico', desc: 'Keywords: "Shilajit Premium", "Suplementos Naturales".', status: 'pending' },
            { id: 'w4', title: 'Política de Privacidad', desc: 'Generar documentos legales obligatorios.', status: 'pending' }
        ]
    },
    {
        id: 'content',
        title: 'Producción Visual',
        subtitle: 'Video & Foto',
        icon: Camera,
        color: 'text-purple-400',
        bg: 'bg-purple-500/10',
        tasks: [
            { id: 'c1', title: 'Video Unboxing', desc: 'Experiencia de apertura premium 4K.', status: 'pending' },
            { id: 'c2', title: 'Explainer Clínico', desc: 'Video educativo sobre beneficios del Shilajit y Ácido Fúlvico.', status: 'pending' },
            { id: 'c3', title: 'Sesión Lifestyle', desc: 'Fotos del producto en uso (Gym, Oficina, Naturaleza).', status: 'pending' },
            { id: 'c4', title: 'Render 3D Hero', desc: 'Loop 3D del frasco rotando para el sitio web.', status: 'pending' }
        ]
    },
    {
        id: 'social',
        title: 'Estrategia Social',
        subtitle: 'Hype & Comunidad',
        icon: Share2,
        color: 'text-pink-400',
        bg: 'bg-pink-500/10',
        tasks: [
            { id: 's1', title: 'Campaña Teaser (Semana -2)', desc: '3 Posts misteriosos revelando la estética "Gold".', status: 'pending' },
            { id: 's2', title: 'Influencer Seeding', desc: 'Enviar 10 kits PR a micro-influencers wellness.', status: 'pending' },
            { id: 's3', title: 'Concurso de Lanzamiento', desc: 'Giveaway para ganar 3 meses de suplementos.', status: 'pending' },
            { id: 's4', title: 'Live de Lanzamiento', desc: 'Q&A en vivo el día de apertura del carrito.', status: 'pending' }
        ]
    }
];
