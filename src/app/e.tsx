'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './page.module.css';

type EyeCard = {
    name: string;
    description: string;
    emotion: string;
    type: 1 | 2 | 3 | 4 | 5;
};

const EYES: EyeCard[] = [
    {
        name: 'Esmeralda Profunda',
        description:
            'Com um anel negro distintivo ao redor da íris, este olhar carrega a intensidade de florestas antigas. A linha escura cria um contraste dramático que hipnotiza.',
        emotion: 'Transmite: Mistério e Profundidade',
        type: 1,
    },
    {
        name: 'Cristal Transparente',
        description:
            'Como vidro polido pelo tempo, reflete a luz de forma única. A transparência revela camadas de cor que dançam com a iluminação.',
        emotion: 'Transmite: Pureza e Sinceridade',
        type: 2,
    },
    {
        name: 'Verde Âmbar',
        description:
            'Pinceladas de castanho dourado se mesclam ao verde, criando um mosaico natural. Como folhas de outono sobre musgo.',
        emotion: 'Transmite: Calor e Acolhimento',
        type: 3,
    },
    {
        name: 'Jade Luminoso',
        description:
            'Um verde vibrante e puro que parece iluminar-se por dentro. Carrega a energia da primavera e a vitalidade da natureza.',
        emotion: 'Transmite: Energia e Esperança',
        type: 4,
    },
    {
        name: 'Oceano Verde',
        description:
            'Ondas de diferentes tons de verde se entrelaçam como correntes marinhas. Um olhar que muda com cada ângulo de observação.',
        emotion: 'Transmite: Serenidade e Sabedoria',
        type: 5,
    },
];

export default function Page() {
    const [current, setCurrent] = useState(0);
    const particlesRef = useRef<HTMLDivElement | null>(null);
    const cursorRef = useRef<HTMLDivElement | null>(null);
    const autoRef = useRef<NodeJS.Timeout | null>(null);

    // Auto-rotate every 5s
    useEffect(() => {
        startAutoRotate();
        function startAutoRotate() {
            if (autoRef.current) clearInterval(autoRef.current);
            autoRef.current = setInterval(() => setCurrent((c) => (c + 1) % EYES.length), 5000);
        }
        return () => {
            if (autoRef.current) clearInterval(autoRef.current);
        };
    }, []);

    // Keyboard navigation
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') setCurrent((c) => (c + 1) % EYES.length);
            if (e.key === 'ArrowLeft') setCurrent((c) => (c - 1 + EYES.length) % EYES.length);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    // Custom cursor follow
    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!cursorRef.current) return;
            cursorRef.current.style.left = `${e.clientX - 10}px`;
            cursorRef.current.style.top = `${e.clientY - 10}px`;
        };
        window.addEventListener('mousemove', onMove);
        return () => window.removeEventListener('mousemove', onMove);
    }, []);

    // Floating particles creation
    useEffect(() => {
        const host = particlesRef.current;
        if (!host) return;

        const createParticle = () => {
            const p = document.createElement('div');
            p.className = styles.particle;
            p.style.left = `${Math.random() * window.innerWidth}px`;
            p.style.animationDelay = `${Math.random() * 15}s`;
            p.style.animationDuration = `${15 + Math.random() * 10}s`;
            host.appendChild(p);
            setTimeout(() => p.remove(), 25000);
        };

        const seedCount = 10;
        for (let i = 0; i < seedCount; i++) setTimeout(createParticle, i * 500);
        const id = setInterval(createParticle, 2000);
        return () => clearInterval(id);
    }, []);

    // Precompute transforms based on `current`
    const transforms = useMemo(() => {
        return EYES.map((_, index) => {
            const angle = ((index - current) * 72) % 360; // 5 cards => 360/5
            const rad = (angle * Math.PI) / 180;
            const x = Math.sin(rad) * 400;
            const z = Math.cos(rad) * 400 - 400;
            const opacity = z > -200 ? 1 : 0.3;
            const pointer = index === current ? 'auto' : 'none';
            return { transform: `translateX(${x}px) translateZ(${z}px)`, opacity, pointerEvents: pointer as const };
        });
    }, [current]);

    const handleHover = (enter: boolean, idx: number) => {
        // No state needed; purely for CSS hover effect handled by class toggles via data attribute
    };

    const onEnterCarousel = () => {
        if (autoRef.current) clearInterval(autoRef.current);
    };
    const onLeaveCarousel = () => {
        autoRef.current = setInterval(() => setCurrent((c) => (c + 1) % EYES.length), 5000);
    };

    const rotate = (dir: 'next' | 'prev') => {
        setCurrent((c) => (dir === 'next' ? (c + 1) % EYES.length : (c - 1 + EYES.length) % EYES.length));
    };

    return (
        <div className={styles.wrapper}>
            <div ref={cursorRef} className={styles.customCursor} aria-hidden />
            <div ref={particlesRef} className={styles.floatingParticles} aria-hidden />

            <div className={styles.container}>
                <h1 className={styles.title}>A Poesia dos Olhos Verdes</h1>
                <p className={styles.subtitle}>Cada olhar conta uma história única</p>

                <div className={styles.carouselContainer}>
                    <div
                        className={styles.carousel}
                        onMouseEnter={onEnterCarousel}
                        onMouseLeave={onLeaveCarousel}
                    >
                        {EYES.map((eye, idx) => {
                            const typeShapeClass = styles[`eyeType${eye.type}_shape` as const];
                            const typeIrisClass = styles[`eyeType${eye.type}_iris` as const];
                            const isActive = idx === current;
                            return (
                                <div
                                    key={eye.name}
                                    className={styles.eyeCard}
                                    style={transforms[idx]}
                                    onMouseEnter={() => handleHover(true, idx)}
                                    onMouseLeave={() => handleHover(false, idx)}
                                    aria-current={isActive}
                                    aria-label={eye.name}
                                >
                                    <div className={styles.eyeVisual}>
                                        <div className={`${styles.eye}`}>
                                            <div className={`${styles.eyeShape} ${typeShapeClass}`}>
                                                <Iris />
                                                {/* Pupil rendered inside Iris component */}
                                            </div>
                                        </div>
                                    </div>

                                    <div className={styles.eyeInfo}>
                                        <h3 className={styles.eyeName}>{eye.name}</h3>
                                        <p className={styles.eyeDescription}>{eye.description}</p>
                                        <p className={styles.eyeEmotion}>{eye.emotion}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className={styles.controls}>
                    <button className={styles.navBtn} onClick={() => rotate('prev')} aria-label="Anterior">
                        ← Anterior
                    </button>
                    <button className={styles.navBtn} onClick={() => rotate('next')} aria-label="Próximo">
                        Próximo →
                    </button>
                </div>

                <div className={styles.indicator}>
                    {EYES.map((_, i) => (
                        <span key={i} className={`${styles.dot} ${i === current ? styles.dotActive : ''}`} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function Iris() {
    // Handles eye tracking within each card
    const irisRef = useRef<HTMLDivElement | null>(null);
    const pupilRef = useRef<HTMLDivElement | null>(null);
    const cardRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const card = cardRef.current?.parentElement?.parentElement?.parentElement as HTMLElement | null;
        if (!card) return;

        const onMove = (e: MouseEvent) => {
            if (!irisRef.current) return;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - 125; // 125 = half of visual height (250)
            const maxMove = 10;
            const moveX = (x / rect.width) * maxMove;
            const moveY = (y / 125) * maxMove;
            irisRef.current.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px))`;
        };

        const onLeave = () => {
            if (irisRef.current) irisRef.current.style.transform = 'translate(-50%, -50%)';
        };

        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseleave', onLeave);
        return () => {
            card.removeEventListener('mousemove', onMove);
            card.removeEventListener('mouseleave', onLeave);
        };
    }, []);

    return (
        <div ref={cardRef}>
            <div ref={irisRef} className={styles.iris}>
                <div ref={pupilRef} className={styles.pupil} />
            </div>
        </div>
    );
}