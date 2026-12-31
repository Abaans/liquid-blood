#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
precision highp sampler2D;
uniform usampler2D rows;
uniform sampler2D store;
uniform sampler2D plate_a;
uniform sampler2D plate_b;
uniform vec4 cover_a;
uniform vec4 cover_b;
uniform vec4 bubble;
uniform vec2 size;
out vec4 answer;
vec4 light(float r, float g, float b, float a) { return vec4(r, g, b, a); }
vec4 even(float x) { return vec4(x); }
float lane(vec4 v, uint i) { return v[i]; }
vec4 blend(vec4 a, vec4 b, float t) { return a + (b - a) * t; }
float least(float a, float b) { return min(a, b); }
float most(float a, float b) { return max(a, b); }
float within(float x, float lo, float hi) { return clamp(x, lo, hi); }
float fields_at(uint i) { return texelFetch(store, ivec2(i % 2048u, i / 2048u), 0).r; }
vec4 data_at(uint i) { return texelFetch(store, ivec2(i, 0), 0); }
vec4 screen(vec3 v) {
    vec3 c = clamp(v, 0.0, 1.0);
    vec3 e = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-6)), vec3(0.4166667)) - 0.055, step(0.0031308, c));
    float n = fract(52.982918 * fract(0.06711056 * gl_FragCoord.x + 0.00583715 * gl_FragCoord.y));
    return vec4(floor(e * 255.0 + n) / 255.0, 1.0);
}const uint BALLS = 12u;
const uint PIECES = 40u;
const uint PIECE = 10u;
const float GLASS_BENDS = 1.45f;
const uint ALL = 4294967295u;
float dot3(vec4 a, vec4 b);
float long3(vec4 a);
vec4 unit3(vec4 a);
float bell(float x);
float soft(float x, float lo, float hi);
uint along_ray(vec4 o, vec4 d);
float far_at(uint which, vec4 p);
vec4 out_of(uint which, vec4 p);
vec4 through_piece(uint at, vec4 o, vec4 d);
vec4 side_of(uint at, float side, vec4 p);
vec4 turned(vec4 d, vec4 n, float eta);
vec4 mirrored(vec4 d, vec4 n);
vec4 rainbow(float s);
vec4 spread(vec4 p, vec4 red, vec4 violet, float begun, float run);
vec4 ray_light(vec4 p, bool inside);
vec4 room(vec4 o, vec4 d);
float lamps(vec4 d);
vec4 slab(float from, float slope, float half_);
vec4 light_pixel(float px, float py);
float dot3(vec4 a, vec4 b) {
    return (((lane(a, 0u) * lane(b, 0u)) + (lane(a, 1u) * lane(b, 1u))) + (lane(a, 2u) * lane(b, 2u)));
}
float long3(vec4 a) {
    return sqrt(dot3(a, a));
}
vec4 unit3(vec4 a) {
    return (a * even((1.0f / most(long3(a), 0.000001f))));
}
float bell(float x) {
    return exp((0.0f - (x * x)));
}
float soft(float x, float lo, float hi) {
    float t = within(((x - lo) / (hi - lo)), 0.0f, 1.0f);
    return ((t * t) * (3.0f - (2.0f * t)));
}
uint along_ray(vec4 o, vec4 d) {
    uint count = uint(lane(data_at(3u), 0u));
    float more = (lane(data_at(3u), 2u) + 0.012f);
    uint found = 0u;
    uint bit = 1u;
    uint i = 0u;
    while (i < count) {
        vec4 b = data_at(uint((BALLS + i)));
        vec4 to = (b - o);
        float far = dot3(to, d);
        float r = (lane(b, 3u) + more);
        if ((r > 0.0f) && ((dot3(to, to) - (far * far)) < (r * r))) {
            found = (found + bit);
        }
        bit = (bit + bit);
        i = (i + 1u);
    }
    return found;
}
float far_at(uint which, vec4 p) {
    vec4 shape = data_at(3u);
    float near = 1000.0f;
    uint i = 0u;
    uint count = uint(lane(shape, 0u));
    float k = lane(shape, 2u);
    uint left = which;
    while ((i < count) && (left > 0u)) {
        if ((left % 2u) == 1u) {
            vec4 b = data_at(uint((BALLS + i)));
            float d = (long3((p - b)) - lane(b, 3u));
            float h = most((k - abs((near - d))), 0.0f);
            near = (least(near, d) - (((h * h) * 0.25f) / k));
        }
        left = (left / 2u);
        i = (i + 1u);
    }
    vec4 sheet = data_at(9u);
    if (lane(sheet, 0u) > 0.0f) {
        float x = (lane(p, 0u) - lane(sheet, 1u));
        float y = (lane(p, 1u) - lane(sheet, 2u));
        float flat_out = most((sqrt(((x * x) + (y * y))) - lane(sheet, 0u)), 0.0f);
        float z = lane(p, 2u);
        float d = (sqrt(((flat_out * flat_out) + (z * z))) - lane(sheet, 3u));
        float h = most((k - abs((near - d))), 0.0f);
        near = (least(near, d) - (((h * h) * 0.25f) / k));
    }
    float t = lane(data_at(0u), 2u);
    return (near + ((lane(data_at(10u), 2u) * sin(((lane(p, 0u) * 4.1f) + (t * 1.1f)))) * sin(((lane(p, 1u) * 3.6f) - (t * 0.9f)))));
}
vec4 out_of(uint which, vec4 p) {
    float h = 0.0015f;
    vec4 a = light(1.0f, -1.0f, -1.0f, 0.0f);
    vec4 b = light(-1.0f, -1.0f, 1.0f, 0.0f);
    vec4 c = light(-1.0f, 1.0f, -1.0f, 0.0f);
    vec4 d = light(1.0f, 1.0f, 1.0f, 0.0f);
    vec4 s = even(h);
    return unit3(((((a * even(far_at(which, (p + (a * s))))) + (b * even(far_at(which, (p + (b * s)))))) + (c * even(far_at(which, (p + (c * s)))))) + (d * even(far_at(which, (p + (d * s)))))));
}
vec4 through_piece(uint at, vec4 o, vec4 d) {
    vec4 miss = light(1.0f, -1.0f, 0.0f, 0.0f);
    vec4 place = data_at(uint(at));
    vec4 q = (o - place);
    float near = dot3(q, d);
    float more = lane(place, 3u);
    if ((dot3(q, q) - (near * near)) > (more * more)) {
        return miss;
    }
    vec4 ax = data_at(uint((at + 1u)));
    vec4 ay = data_at(uint((at + 2u)));
    vec4 az = data_at(uint((at + 3u)));
    vec4 from = light((dot3(ax, q) + lane(ax, 3u)), (dot3(ay, q) + lane(ay, 3u)), (dot3(az, q) + lane(az, 3u)), 0.0f);
    vec4 to = light(dot3(ax, d), dot3(ay, d), dot3(az, d), 0.0f);
    float round = lane(data_at(3u), 3u);
    float b = dot3(from, to);
    float k = (((b * b) - dot3(from, from)) + (round * round));
    if (k <= 0.0f) {
        return miss;
    }
    float enter = ((0.0f - b) - sqrt(k));
    float leave = ((0.0f - b) + sqrt(k));
    float first = 0.0f;
    float last = 0.0f;
    uint c = 4u;
    while (c < PIECE) {
        vec4 cut_ = data_at(uint((at + c)));
        float slope = dot3(cut_, to);
        float room_ = (lane(cut_, 3u) - dot3(cut_, from));
        if (abs(slope) < 0.000001f) {
            if (room_ < 0.0f) {
                return miss;
            }
        } else {
            float t = (room_ / slope);
            if ((slope < 0.0f) && (t > enter)) {
                enter = t;
                first = float(c);
            }
            if ((slope > 0.0f) && (t < leave)) {
                leave = t;
                last = float(c);
            }
        }
        c = (c + 1u);
    }
    return light(enter, leave, first, last);
}
vec4 side_of(uint at, float side, vec4 p) {
    vec4 ax = data_at(uint((at + 1u)));
    vec4 ay = data_at(uint((at + 2u)));
    vec4 az = data_at(uint((at + 3u)));
    vec4 q = (p - data_at(uint(at)));
    vec4 n = light((dot3(ax, q) + lane(ax, 3u)), (dot3(ay, q) + lane(ay, 3u)), (dot3(az, q) + lane(az, 3u)), 0.0f);
    if (side > 0.5f) {
        n = data_at(uint((at + uint(side))));
    }
    return unit3((((ax * even(lane(n, 0u))) + (ay * even(lane(n, 1u)))) + (az * even(lane(n, 2u)))));
}
vec4 turned(vec4 d, vec4 n, float eta) {
    float c = (0.0f - dot3(d, n));
    float k = (1.0f - ((eta * eta) * (1.0f - (c * c))));
    if (k < 0.0f) {
        return even(0.0f);
    }
    return ((d * even(eta)) + (n * even(((eta * c) - sqrt(k)))));
}
vec4 mirrored(vec4 d, vec4 n) {
    return (d - (n * even((2.0f * dot3(d, n)))));
}
vec4 rainbow(float s) {
    return light((bell(((s - 0.06f) / 0.27f)) + (0.42f * bell(((s - 1.0f) / 0.17f)))), (0.86f * bell(((s - 0.42f) / 0.2f))), (1.15f * bell(((s - 0.8f) / 0.2f))), 0.0f);
}
vec4 spread(vec4 p, vec4 red, vec4 violet, float begun, float run) {
    float x = lane(p, 0u);
    float y = lane(p, 1u);
    float rx = lane(red, 2u);
    float ry = lane(red, 3u);
    float along = (((x - lane(red, 0u)) * rx) + ((y - lane(red, 1u)) * ry));
    if ((along < 0.0f) || ((begun + along) > run)) {
        return even(0.0f);
    }
    float a = ((rx * (y - lane(red, 1u))) - (ry * (x - lane(red, 0u))));
    float b = ((lane(violet, 2u) * (y - lane(violet, 1u))) - (lane(violet, 3u) * (x - lane(violet, 0u))));
    float wide = abs((a - b));
    float half_ = most((wide * 0.5f), 0.0065f);
    float mid = ((a + b) * 0.5f);
    float s = ((a > b) ? (0.5f + (mid / (2.0f * half_))) : (0.5f - (mid / (2.0f * half_))));
    float u = (mid / half_);
    float core = (exp((0.0f - (((u * u) * u) * u))) * (((0.0065f / half_) * 0.7f) + 0.3f));
    vec4 color = blend(light(1.0f, 0.94f, 0.88f, 0.0f), rainbow(s), soft(wide, 0.004f, 0.03f));
    float halo = (((0.5f * bell((mid / (half_ + 0.022f)))) + (0.09f * bell((mid / (half_ + 0.09f))))) * soft(along, 0.0f, 0.16f));
    return ((color * even((core * 3.4f))) + (light(0.32f, 0.12f, 0.10f, 0.0f) * even((halo * 0.3f))));
}
vec4 ray_light(vec4 p, bool inside) {
    float power = lane(data_at(8u), 2u);
    if (power <= 0.0f) {
        return even(0.0f);
    }
    vec4 first = data_at(4u);
    float x = lane(p, 0u);
    float run = lane(data_at(10u), 3u);
    float left = (0.0f - lane(data_at(1u), 3u));
    bool hit = (lane(first, 3u) > 0.5f);
    float met = (lane(first, 0u) - left);
    if (inside) {
        if (!hit) {
            return even(0.0f);
        }
        vec4 inner = data_at(5u);
        vec4 a = light(lane(first, 0u), lane(first, 1u), lane(inner, 0u), lane(inner, 1u));
        vec4 b = light(lane(first, 0u), lane(first, 1u), lane(inner, 2u), lane(inner, 3u));
        return (spread(p, a, b, met, run) * even(power));
    }
    vec4 sum = even(0.0f);
    if (!hit || (x < lane(first, 0u))) {
        float d = (lane(p, 1u) - lane(first, 2u));
        float on = (1.0f - soft((x - left), (run - 0.03f), run));
        float front = (run - (x - left));
        float near = (hit ? soft((lane(first, 0u) - x), 0.0f, 0.16f) : 1.0f);
        float line = (((3.8f * bell((d / 0.0046f))) + ((((0.13f * bell((d / 0.015f))) + (0.022f * bell((d / 0.036f)))) + (0.006f * bell((d / 0.085f)))) * near)) + ((0.9f * bell((front / 0.07f))) * bell((d / 0.02f))));
        sum = (light(1.0f, 0.93f, 0.87f, 0.0f) * even((line * on)));
    }
    if (hit) {
        sum = (sum + spread(p, data_at(6u), data_at(7u), (met + 0.6f), run));
    }
    return (sum * even(power));
}
vec4 room(vec4 o, vec4 d) {
    float glow = lane(data_at(8u), 0u);
    float floor_y = lane(data_at(8u), 1u);
    float dz = most(lane(d, 2u), 0.0001f);
    vec4 sum = even(0.0f);
    float ox = lane(o, 0u);
    float oy = lane(o, 1u);
    float oz = lane(o, 2u);
    float dx = lane(d, 0u);
    float dy = lane(d, 1u);
    float power = 1.0f;
    float spread_out = 1.0f;
    float down = ((floor_y - oy) / least(dy, -0.0001f));
    if ((dy < 0.0f) && ((oz + (down * dz)) < 2.6f)) {
        ox = (ox + (dx * down));
        oy = floor_y;
        oz = (oz + (down * dz));
        dy = (0.0f - dy);
        float away = soft(oz, -3.2f, 2.6f);
        power = (0.03f + ((((0.8f * away) * away) * away) * away));
        spread_out = (1.0f + (0.5f * (1.0f - away)));
        vec4 c = data_at(11u);
        float cx = (ox - lane(c, 0u));
        float cz = (oz - 0.1f);
        float ring = sqrt(((cx * cx) + ((cz * cz) * 0.8f)));
        float pool = ((((bell((ring / 0.5f)) * 0.1f) + (bell(((ring - 0.42f) / 0.05f)) * 0.05f)) + ((bell(((cx - 0.12f) / 0.09f)) * bell((cz / 0.1f))) * 0.9f)) + ((bell(((cx - 0.04f) / 0.05f)) * bell(((cz + 0.8f) / 0.55f))) * 0.3f));
        sum = (light(1.0f, 0.055f, 0.06f, 0.0f) * even((pool * lane(c, 1u))));
        float from = lane(c, 2u);
        float to = lane(c, 3u);
        float w = abs((to - from));
        if (w > 0.0001f) {
            float s = ((ox - from) / (to - from));
            float z = (oz + 0.02f);
            float streak = ((z < 0.0f) ? (bell((z / 1.1f)) * 0.12f) : 0.0f);
            float t = (((s - 0.5f) * least(1.0f, (1.0f / (1.0f + (abs(z) * 1.6f))))) + 0.5f);
            sum = (sum + (rainbow(t) * even(((((soft(t, -0.3f, 0.05f) * (1.0f - soft(t, 0.95f, 1.3f))) * ((bell((z / 0.03f)) * 2.2f) + streak)) * lane(data_at(8u), 2u)) * lane(data_at(2u), 3u)))));
        }
    }
    if (lane(d, 2u) <= 0.0f) {
        return sum;
    }
    float t = ((2.6f - oz) / dz);
    float wx = (abs(((ox + (dx * t)) - lane(data_at(2u), 0u))) / spread_out);
    float wy = (abs(((oy + (dy * t)) - 0.25f)) / spread_out);
    float box_ = ((1.0f - soft(wx, 0.5f, 2.6f)) * (1.0f - soft(wy, 0.35f, 1.75f)));
    float red = (((box_ * box_) * glow) * power);
    return (sum + light((0.52f * red), (0.0035f * red), (0.005f * red), 0.0f));
}
float lamps(vec4 d) {
    float z = (0.0f - lane(d, 2u));
    if (z < 0.02f) {
        return 0.0f;
    }
    float u = (lane(d, 0u) / z);
    float v = (lane(d, 1u) / z);
    float side = ((1.0f - soft(abs((u + 1.35f)), 0.05f, 0.1f)) * (1.0f - soft(abs((v - 0.1f)), 0.9f, 1.5f)));
    float other = ((1.0f - soft(abs((u - 1.9f)), 0.03f, 0.09f)) * (1.0f - soft(abs((v + 0.2f)), 0.8f, 1.5f)));
    float above = ((1.0f - soft(abs((v - 1.7f)), 0.06f, 0.16f)) * (1.0f - soft(abs((u - 0.2f)), 0.5f, 1.2f)));
    return (((side * 9.0f) + (other * 6.0f)) + (above * 11.0f));
}
vec4 slab(float from, float slope, float half_) {
    float safe = ((abs(slope) < 0.00001f) ? 0.00001f : slope);
    float a = (((0.0f - half_) - from) / safe);
    float b = ((half_ - from) / safe);
    return light(least(a, b), most(a, b), 0.0f, 0.0f);
}
vec4 light_pixel(float px, float py) {
    vec4 frame = data_at(0u);
    float high = lane(frame, 1u);
    float x = (((px * 2.0f) - lane(frame, 0u)) / high);
    float y = (1.0f - ((py * 2.0f) / high));
    vec4 eye = light(0.0f, 0.0f, -5.0f, 0.0f);
    vec4 o = eye;
    vec4 d = unit3(light(x, y, 5.0f, 0.0f));
    vec4 sum = even(0.0f);
    vec4 through = even(1.0f);
    bool broken = (lane(data_at(3u), 1u) > 0.5f);
    vec4 hold = data_at(2u);
    vec4 middle = light(lane(hold, 0u), lane(hold, 1u), 0.0f, 0.0f);
    uint leg = 0u;
    while (leg < 3u) {
        uint which = 0u;
        bool hit = false;
        vec4 p = o;
        vec4 half_ = data_at(1u);
        vec4 ax = slab((lane(o, 0u) - lane(middle, 0u)), lane(d, 0u), lane(half_, 0u));
        vec4 ay = slab((lane(o, 1u) - lane(middle, 1u)), lane(d, 1u), lane(half_, 1u));
        vec4 az = slab(lane(o, 2u), lane(d, 2u), lane(half_, 2u));
        float t = most(most(lane(ax, 0u), lane(ay, 0u)), most(lane(az, 0u), 0.0f));
        float last = least(least(lane(ax, 1u), lane(ay, 1u)), lane(az, 1u));
        uint piece = 0u;
        float side = 0.0f;
        if ((t < last) && broken) {
            float best = 1000.0f;
            uint i = 0u;
            uint count = uint(lane(data_at(3u), 1u));
            while (i < count) {
                vec4 met = through_piece((PIECES + (i * PIECE)), o, d);
                float begin = most(lane(met, 0u), 0.0f);
                if ((lane(met, 1u) > (begin + 0.0005f)) && (begin < best)) {
                    best = begin;
                    piece = (PIECES + (i * PIECE));
                    side = lane(met, 2u);
                    hit = true;
                }
                i = (i + 1u);
            }
            if (hit) {
                p = (o + (d * even(best)));
            }
        }
        if ((t < last) && !broken) {
            which = along_ray(o, d);
        }
        if ((which > 0u) || (((t < last) && !broken) && (lane(data_at(9u), 0u) > 0.0f))) {
            uint step = 0u;
            while ((step < 56u) && (t < last)) {
                p = (o + (d * even(t)));
                float f = far_at(which, p);
                if (f < 0.0012f) {
                    hit = true;
                    step = 100u;
                }
                t = (t + (f * 0.94f));
                step = (step + 1u);
            }
        }
        if (hit) {
            if ((lane(o, 2u) < 0.0f) && (lane(p, 2u) > 0.0f)) {
                sum = (sum + (through * ray_light((o + (d * even(((0.0f - lane(o, 2u)) / lane(d, 2u))))), false)));
            }
            vec4 n = (broken ? side_of(piece, side, p) : out_of(which, p));
            float facing = within((0.0f - dot3(d, n)), 0.0f, 1.0f);
            float edge = (1.0f - facing);
            float shine = (0.034f + (((((0.966f * edge) * edge) * edge) * edge) * edge));
            vec4 r = mirrored(d, n);
            float seen = lamps(r);
            sum = (sum + ((through * (light(seen, (seen * 0.95f), (seen * 0.92f), 0.0f) + room(p, r))) * even(shine)));
            if (broken) {
                sum = (sum + ((through * light(0.11f, 0.004f, 0.005f, 0.0f)) * even((facing * facing))));
            }
            through = (through * even((1.0f - shine)));
            vec4 e = turned(d, n, (1.0f / GLASS_BENDS));
            vec4 q = (p - (n * even(0.006f)));
            uint bounce = 0u;
            while (bounce < 2u) {
                float s = 0.0f;
                vec4 w = q;
                vec4 m = q;
                if (broken) {
                    vec4 met = through_piece(piece, q, e);
                    s = most(lane(met, 1u), 0.0f);
                    w = (q + (e * even(s)));
                    m = (side_of(piece, lane(met, 3u), w) * even(-1.0f));
                } else {
                    uint inner = along_ray(q, unit3(e));
                    uint step = 0u;
                    while (step < 34u) {
                        w = (q + (e * even(s)));
                        float f = (0.0f - far_at(inner, w));
                        if (f < 0.0008f) {
                            step = 100u;
                        }
                        s = (s + most((f * 0.95f), 0.003f));
                        step = (step + 1u);
                    }
                    m = (out_of(inner, w) * even(-1.0f));
                }
                float z0 = lane(q, 2u);
                float z1 = lane(w, 2u);
                if (((z0 * z1) < 0.0f) && (bounce == 0u)) {
                    sum = (sum + (through * ray_light((q + ((w - q) * even((z0 / (z0 - z1))))), true)));
                }
                through = (through * light(exp((0.0f - (s * 0.10f))), exp((0.0f - (s * 1.5f))), exp((0.0f - (s * 1.4f))), 0.0f));
                vec4 gone = turned(e, m, GLASS_BENDS);
                if (dot3(gone, gone) > 0.1f) {
                    e = gone;
                    q = (w - (m * even(0.008f)));
                    bounce = 10u;
                } else {
                    e = mirrored(e, m);
                    q = (w + (m * even(0.006f)));
                    bounce = (bounce + 1u);
                }
            }
            if (bounce < 10u) {
                through = (through * even(0.25f));
                if (broken) {
                    sum = (sum + ((through * light(0.85f, 0.02f, 0.025f, 0.0f)) * even(lane(data_at(8u), 0u))));
                }
            }
            o = q;
            d = unit3(e);
            leg = (leg + 1u);
        } else {
            leg = 10u;
        }
    }
    if ((lane(o, 2u) < 0.0f) && (lane(d, 2u) > 0.0001f)) {
        sum = (sum + (through * ray_light((o + (d * even(((0.0f - lane(o, 2u)) / lane(d, 2u))))), false)));
    }
    sum = (sum + (through * room(o, d)));
    float speck = (sin(((px * 12.9898f) + (py * 78.233f))) * 43758.547f);
    float grain = (((speck - floor(speck)) - 0.5f) / 160.0f);
    return light(((1.0f - exp((0.0f - (lane(sum, 0u) * 1.35f)))) + grain), ((1.0f - exp((0.0f - (lane(sum, 1u) * 1.35f)))) + (grain * 0.4f)), ((1.0f - exp((0.0f - (lane(sum, 2u) * 1.35f)))) + (grain * 0.4f)), 1.0f);
}
void main() { answer = screen(light_pixel(gl_FragCoord.x, size.y - gl_FragCoord.y).rgb); }