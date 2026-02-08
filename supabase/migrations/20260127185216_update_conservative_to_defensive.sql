/*
  # Update Conservative Profile to Defensive

  1. Changes
    - Update all 'conservative' values to 'defensive' in portfolios.core_profile
    - Update all 'conservative' values to 'defensive' in onboarding_responses.assigned_profile
    
  2. Notes
    - This migration renames the Conservative profile to Defensive across all user data
    - No data loss, only profile name update
*/

-- Update portfolios table
UPDATE portfolios 
SET core_profile = 'defensive' 
WHERE core_profile = 'conservative';

-- Update onboarding_responses table
UPDATE onboarding_responses 
SET assigned_profile = 'defensive' 
WHERE assigned_profile = 'conservative';