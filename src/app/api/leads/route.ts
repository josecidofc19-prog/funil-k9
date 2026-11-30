import { NextResponse } from 'next/server';
import { createLeadSchema } from '@/lib/k9/schemas';
import { saveCheckoutLead } from '@/lib/supabase/rest';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const parsed = createLeadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Confira seu nome e e-mail antes de continuar.', issues: parsed.error.issues.map((issue) => issue.message) },
      { status: 400 },
    );
  }

  try {
    const leadId = await saveCheckoutLead({
      lead: parsed.data.lead,
      attribution: parsed.data.params,
    });
    return NextResponse.json({ leadId }, { status: 201 });
  } catch (error) {
    console.error('lead:save:error', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json(
      { error: 'Não foi possível salvar seus dados agora. Tente novamente em instantes.' },
      { status: 503 },
    );
  }
}
