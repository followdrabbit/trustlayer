/**
 * Initialize reference data in the database if tables are empty
 * This runs once when the app loads to populate empty databases
 */

import { supabase } from '@/integrations/supabase/client';
import taxonomyData from '@/data/taxonomy.json';
import frameworksData from '@/data/frameworks.json';
import questionsData from '@/data/questions.json';
import cloudSecurityTaxonomy from '@/data/cloud-security-taxonomy.json';
import cloudSecurityQuestions from '@/data/cloud-security-questions.json';
import devsecopsQuestions from '@/data/devsecops-questions.json';
import devsecopssTaxonomy from '@/data/devsecops-taxonomy.json';

// Flag to prevent multiple initialization attempts
let initializationAttempted = false;

/**
 * Check if reference data needs to be initialized
 */
async function checkNeedsInitialization(): Promise<boolean> {
  try {
    // Check if security_domains table is empty
    const { data: domains, error } = await supabase
      .from('security_domains')
      .select('domain_id')
      .limit(1);

    if (error) {
      console.error('Error checking security_domains:', error);
      return false;
    }

    return !domains || domains.length === 0;
  } catch (error) {
    console.error('Error checking initialization status:', error);
    return false;
  }
}

/**
 * Initialize reference data by calling the edge function
 */
export async function initializeReferenceData(): Promise<{
  success: boolean;
  message: string;
  details?: Record<string, unknown>;
}> {
  // Prevent multiple attempts
  if (initializationAttempted) {
    return { success: true, message: 'Initialization already attempted' };
  }
  initializationAttempted = true;

  try {
    // Check if initialization is needed
    const needsInit = await checkNeedsInitialization();
    
    if (!needsInit) {
      console.log('Reference data already exists, skipping initialization');
      return { success: true, message: 'Data already initialized' };
    }

    console.log('Initializing reference data...');

    // Call the edge function to initialize base data
    const { data, error } = await supabase.functions.invoke('init-reference-data', {
      method: 'POST',
    });

    if (error) {
      console.error('Error calling init-reference-data:', error);
      return { success: false, message: error.message };
    }

    console.log('Reference data initialized:', data);
    
    // Now populate subcategories and questions
    await initializeSubcategories();
    await initializeDefaultQuestions();

    return { 
      success: true, 
      message: 'Reference data initialized successfully',
      details: data 
    };
  } catch (error) {
    console.error('Error initializing reference data:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Initialize subcategories from taxonomy JSON files
 */
async function initializeSubcategories(): Promise<void> {
  try {
    // Check if subcategories already exist
    const { data: existing } = await supabase
      .from('subcategories')
      .select('subcat_id')
      .limit(1);

    if (existing && existing.length > 0) {
      console.log('Subcategories already exist, skipping');
      return;
    }

    interface SubcatInput {
      subcat_id: string;
      domain_id: string;
      subcat_name: string;
      definition: string;
      objective: string;
      security_outcome: string;
      criticality: string;
      weight: number;
      ownership_type: string;
      risk_summary: string;
      framework_refs: string[];
      security_domain_id: string;
    }

    const allSubcats: SubcatInput[] = [];

    // AI Security subcategories
    if (taxonomyData.subcategories) {
      for (const subcat of taxonomyData.subcategories) {
        allSubcats.push({
          subcat_id: subcat.subcatId,
          domain_id: subcat.domainId,
          subcat_name: subcat.subcatName,
          definition: subcat.definition || '',
          objective: subcat.objective || '',
          security_outcome: subcat.securityOutcome || '',
          criticality: subcat.criticality || 'Medium',
          weight: subcat.weight || 1.0,
          ownership_type: subcat.ownershipType || 'GRC',
          risk_summary: subcat.riskSummary || '',
          framework_refs: subcat.frameworkRefs || [],
          security_domain_id: 'AI_SECURITY',
        });
      }
    }

    // Cloud Security subcategories
    if (cloudSecurityTaxonomy.subcategories) {
      for (const subcat of cloudSecurityTaxonomy.subcategories) {
        allSubcats.push({
          subcat_id: subcat.subcatId,
          domain_id: subcat.domainId,
          subcat_name: subcat.subcatName,
          definition: subcat.definition || '',
          objective: subcat.objective || '',
          security_outcome: subcat.securityOutcome || '',
          criticality: subcat.criticality || 'Medium',
          weight: subcat.weight || 1.0,
          ownership_type: subcat.ownershipType || 'Engineering',
          risk_summary: subcat.riskSummary || '',
          framework_refs: subcat.frameworkRefs || [],
          security_domain_id: 'CLOUD_SECURITY',
        });
      }
    }

    // DevSecOps subcategories
    if (devsecopssTaxonomy.subcategories) {
      for (const subcat of devsecopssTaxonomy.subcategories) {
        allSubcats.push({
          subcat_id: subcat.subcatId,
          domain_id: subcat.domainId,
          subcat_name: subcat.subcatName,
          definition: subcat.definition || '',
          objective: subcat.objective || '',
          security_outcome: subcat.securityOutcome || '',
          criticality: subcat.criticality || 'Medium',
          weight: subcat.weight || 1.0,
          ownership_type: subcat.ownershipType || 'Engineering',
          risk_summary: subcat.riskSummary || '',
          framework_refs: subcat.frameworkRefs || [],
          security_domain_id: 'DEVSECOPS',
        });
      }
    }

    if (allSubcats.length === 0) {
      console.log('No subcategories to insert');
      return;
    }

    // Insert in batches
    const batchSize = 50;
    for (let i = 0; i < allSubcats.length; i += batchSize) {
      const batch = allSubcats.slice(i, i + batchSize);
      const { error } = await supabase.from('subcategories').insert(batch);
      if (error) {
        console.error('Error inserting subcategories batch:', error);
      }
    }

    console.log(`Inserted ${allSubcats.length} subcategories`);
  } catch (error) {
    console.error('Error initializing subcategories:', error);
  }
}

/**
 * Initialize default questions from questions JSON files
 */
async function initializeDefaultQuestions(): Promise<void> {
  try {
    // Check if questions already exist
    const { data: existing } = await supabase
      .from('default_questions')
      .select('question_id')
      .limit(1);

    if (existing && existing.length > 0) {
      console.log('Default questions already exist, skipping');
      return;
    }

    interface QuestionInput {
      question_id: string;
      domain_id: string;
      subcat_id: string;
      question_text: string;
      expected_evidence: string;
      imperative_checks: string;
      risk_summary: string;
      frameworks: string[];
      ownership_type: string;
      security_domain_id: string;
    }

    const allQuestions: QuestionInput[] = [];

    // AI Security questions
    if (questionsData.questions) {
      for (const q of questionsData.questions) {
        allQuestions.push({
          question_id: q.questionId,
          domain_id: q.domainId,
          subcat_id: q.subcatId,
          question_text: q.questionText,
          expected_evidence: q.expectedEvidence || '',
          imperative_checks: q.imperativeChecks || '',
          risk_summary: q.riskSummary || '',
          frameworks: q.frameworks || [],
          ownership_type: q.ownershipType || 'Engineering',
          security_domain_id: 'AI_SECURITY',
        });
      }
    }

    // Cloud Security questions
    if (cloudSecurityQuestions.questions) {
      for (const q of cloudSecurityQuestions.questions) {
        allQuestions.push({
          question_id: q.questionId,
          domain_id: q.domainId,
          subcat_id: q.subcatId,
          question_text: q.questionText,
          expected_evidence: q.expectedEvidence || '',
          imperative_checks: q.imperativeChecks || '',
          risk_summary: q.riskSummary || '',
          frameworks: q.frameworks || [],
          ownership_type: q.ownershipType || 'Engineering',
          security_domain_id: 'CLOUD_SECURITY',
        });
      }
    }

    // DevSecOps questions
    if (devsecopsQuestions.questions) {
      for (const q of devsecopsQuestions.questions) {
        allQuestions.push({
          question_id: q.questionId,
          domain_id: q.domainId,
          subcat_id: q.subcatId,
          question_text: q.questionText,
          expected_evidence: q.expectedEvidence || '',
          imperative_checks: q.imperativeChecks || '',
          risk_summary: q.riskSummary || '',
          frameworks: q.frameworks || [],
          ownership_type: q.ownershipType || 'Engineering',
          security_domain_id: 'DEVSECOPS',
        });
      }
    }

    if (allQuestions.length === 0) {
      console.log('No questions to insert');
      return;
    }

    // Insert in batches
    const batchSize = 50;
    for (let i = 0; i < allQuestions.length; i += batchSize) {
      const batch = allQuestions.slice(i, i + batchSize);
      const { error } = await supabase.from('default_questions').insert(batch);
      if (error) {
        console.error('Error inserting questions batch:', error);
      }
    }

    console.log(`Inserted ${allQuestions.length} default questions`);
  } catch (error) {
    console.error('Error initializing default questions:', error);
  }
}
