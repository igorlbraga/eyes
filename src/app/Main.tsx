"use client"

import { ComponentRef, useEffect, useRef, useState } from "react";
import styles from "./main.module.css";

export const MainComponent = () => {
    const [current, setCurrent] = useState()

    const particlesRef = useRef<ComponentRef<"div">>(null)
    const cursorRef = useRef<ComponentRef<"div">>(null)
    const autoRef = useRef<ComponentRef<"div">>(null)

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

    return (
        <div className={styles.wrapper}>
            <div ref={cursorRef} className={styles.customCursor} aria-hidden />
            <div ref={particlesRef} className={styles.floatingParticles} aria-hidden />

            <div className={styles.container}>
                <h1 className={styles.title}>The Green Eyes Poety</h1>
                <p className={styles.subtitle}>Each look tells a history</p>


            </div>
        </div>
    );
}