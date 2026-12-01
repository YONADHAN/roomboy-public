import { describe, expect, it } from 'vitest';
import { createPropertyViewModel } from './property.view-model';
import type { PublicProperty } from '@/services/property.service';
import { jsonLd, humanizeSlug } from '@/lib/seo';

const property = (attributes: PublicProperty['attributes'], overrides: Partial<PublicProperty> = {}): PublicProperty => ({
    _id: '1',
    propertyId: 'uuid',
    slug: 'sea-view',
    title: 'Sea View',
    price: 0,
    location: { address: 'Kakkanad', city: 'Kochi' },
    mainImage: '',
    images: [],
    attributes,
    ...overrides,
});

describe('createPropertyViewModel', () => {
    it('embeds only well-formed YouTube videos (privacy-enhanced domain)', () => {
        const vm = createPropertyViewModel(property({ youtube_link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }));
        expect(vm.video?.embedUrl).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0');
        expect(createPropertyViewModel(property({ youtube_link: 'https://youtu.be/dQw4w9WgXcQ' })).video?.type).toBe('youtube');
    });

    it('never puts arbitrary URLs into the video iframe', () => {
        for (const url of ['javascript:alert(1)', 'https://evil.example/page', 'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ']) {
            expect(createPropertyViewModel(property({ video_url: url })).video).toBeUndefined();
        }
    });

    it('handles missing images and falls back to the rent attribute for price', () => {
        const vm = createPropertyViewModel(property({ monthly_rent: 12000 }, { mainImage: '', images: [] }));
        expect(vm.images).toEqual([]);
        expect(vm.displayPrice).toBe(12000);
    });

    it('ignores non-string descriptions', () => {
        expect(createPropertyViewModel(property({ description: 42 })).description).toBe('');
    });
});

describe('seo helpers', () => {
    it('escapes "<" in JSON-LD so content cannot close the script tag', () => {
        const out = jsonLd({ name: '</script><script>alert(1)</script>' });
        expect(out).not.toContain('<');
        expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>');
    });

    it('humanizes location slugs', () => {
        expect(humanizeSlug('kakkanad-kochi')).toBe('Kakkanad Kochi');
    });
});
