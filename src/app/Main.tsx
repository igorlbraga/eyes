"use client"

import { ComponentRef, useEffect, useMemo, useRef, useState } from "react";
import styles from "./main.module.css";

type EyeCard = {
    name: string;
    description: string;
    emotion: string;
    type: 1 | 2 | 3 | 4 | 5;
};

const eyes: EyeCard[] = [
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

export const MainComponent = () => {
    const particlesRef = useRef<ComponentRef<"div">>(null)
    const cursorRef = useRef<ComponentRef<"div">>(null)

    const [current, setCurrent] = useState(0)
    const autoRef = useRef<NodeJS.Timeout>(null)

    useEffect(() => {
        const host = particlesRef.current;
        if (!host) return;

        const createParticle = () => {
            const p = document.createElement('div');
            p.className = styles.particle;
            p.style.left = `${Math.random() * window.innerWidth}px`;
            const delay = Math.random() * 15;
            const duration = 15 + Math.random() * 10
            p.style.animation = `float ${duration}s linear ${delay}s infinite both`
            host.appendChild(p);
            setTimeout(() => p.remove(), 25000);
        };

        const seedCount = 10;
        for (let i = 0; i < seedCount; i++) setTimeout(createParticle, i * 500);
        const id = setInterval(createParticle, 2000);
        return () => { clearInterval(id); host.innerHTML = '' }
    }, []);

    useEffect(() => {
        const onMove = (e: MouseEvent) => {
            if (!cursorRef.current) return
            cursorRef.current.style.left = `${e.clientX - 10}px`
            cursorRef.current.style.top = `${e.clientY - 10}px`
        }
        window.addEventListener("mousemove", onMove)
        return () => window.removeEventListener("mousemove", onMove)
    }, []);

    const transforms = useMemo(() => {
        return eyes.map((_, idx) => {
            const angle = ((idx - current) * 72) % 360
            const rad = (angle * Math.PI) / 180
            const x = Math.sin(rad) * 400
            const z = Math.cos(rad) * 400 - 400
            const opacity = z > -200 ? 1 : 0.3
            const pointer = idx === current ? 'auto' : 'none'
            return { transform: `translateX(${x}px) translateZ(${z}px)`, opacity, pointerEvents: pointer as "auto" | "none" }
        })
    }, [current])

    const onEnterCarousel = () => {
        if (autoRef.current) clearInterval(autoRef.current)
    }

    const onLeaveCarousel = () => {
        autoRef.current = setInterval(() => setCurrent((c) => (c + 1) % eyes.length), 5000)
    }

    return (
        <div className={styles.wrapper}>
            <div ref={cursorRef} className={styles.customCursor} aria-hidden />
            <div ref={particlesRef} className={styles.floatingParticles} aria-hidden />

            <div className={styles.container}>
                <h1 className={styles.title}>The Green Eyes Poety</h1>
                <p className={styles.subtitle}>Each look tells a history</p>

                <div className={styles.carouselContainer}>
                    <div className={styles.carousel}
                        onMouseEnter={onEnterCarousel}
                        onMouseLeave={onLeaveCarousel}>
                        {eyes.map((eye, idx) => {
                            const typeShapeClass = styles[`eyeType${eye.type}_shape` as const]
                            const typeIrisClass = styles[`eyeType${eye.type}_iris` as const]
                            const isActive = idx === current
                            return (
                                <div key={eye.name}
                                    className={styles.eyeCard}
                                    style={transforms[idx]}
                                    aria-current={isActive}
                                    aria-label={eye.name}
                                >
                                    <div className={styles.eyeVisual}></div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}